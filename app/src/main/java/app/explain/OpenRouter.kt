package app.explain

import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/** An answer being written by OpenRouter; the card reads [progress] as it ticks. */
class Answer(key: String, effort: String, limit: Int, system: String, prompt: String) {
    private val text = StringBuilder()
    private var done = false
    private var error = ""
    @Volatile private var stopped = false
    @Volatile private var connection: HttpURLConnection? = null

    init {
        thread {
            val failed = try {
                write(key, effort, limit, system, prompt)
                if (text.isBlank()) "The model gave no answer. Try again." else ""
            } catch (e: Refused) {
                e.message!!
            } catch (e: Exception) {
                "OpenRouter is not reachable. Check the connection."
            }
            synchronized(text) { error = failed; done = true }
        }
    }

    fun progress(): String = synchronized(text) {
        JSONObject().put("text", text.toString()).put("done", done).put("error", error).toString()
    }

    fun stop() {
        stopped = true
        // Not on the caller's thread: closing a connection can wait on the network.
        thread { runCatching { connection?.disconnect() } }
    }

    private class Refused(message: String) : Exception(message)

    private fun write(key: String, effort: String, limit: Int, system: String, prompt: String) {
        val message = { role: String, content: String -> JSONObject().put("role", role).put("content", content) }
        val body = JSONObject()
            .put("model", MODEL)
            .put("stream", true)
            .put("max_tokens", limit)
            .put("reasoning", JSONObject().put("effort", effort).put("exclude", true))
            .put("messages", JSONArray().put(message("system", system)).put(message("user", prompt)))
        val conn = URL("${BuildConfig.API}/chat/completions").openConnection() as HttpURLConnection
        connection = conn
        try {
            conn.requestMethod = "POST"
            conn.connectTimeout = 15_000
            conn.readTimeout = 60_000
            conn.doOutput = true
            conn.setRequestProperty("Authorization", "Bearer $key")
            conn.setRequestProperty("Content-Type", "application/json")
            conn.outputStream.use { it.write(body.toString().toByteArray()) }
            val code = conn.responseCode
            if (code != 200) {
                val said = conn.errorStream?.bufferedReader()?.use { it.readText() }.orEmpty()
                throw Refused(refused(code, said))
            }
            conn.inputStream.bufferedReader().useLines { lines ->
                for (line in lines) {
                    if (stopped) return
                    val data = line.takeIf { it.startsWith("data:") }?.removePrefix("data:")?.trim() ?: continue
                    if (data == "[DONE]") return
                    val chunk = runCatching { JSONObject(data) }.getOrNull() ?: continue
                    chunk.optJSONObject("error")?.let { throw Refused("OpenRouter: ${it.optString("message")}") }
                    val delta = chunk.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("delta") ?: continue
                    if (!delta.isNull("content")) synchronized(text) { text.append(delta.optString("content")) }
                }
            }
        } finally {
            conn.disconnect()
        }
    }

    private fun refused(code: Int, said: String) = when (code) {
        401 -> "The OpenRouter API key is not valid. Open Fukidashi from the app list to change it."
        402 -> "The OpenRouter account is out of credit. Add some at openrouter.ai."
        429 -> "OpenRouter is taking no more requests for now. Try again in a minute."
        else -> "OpenRouter answered $code " +
            runCatching { JSONObject(said).getJSONObject("error").getString("message") }.getOrDefault("")
    }

    private companion object { const val MODEL = "google/gemini-3.8-flash" }
}
