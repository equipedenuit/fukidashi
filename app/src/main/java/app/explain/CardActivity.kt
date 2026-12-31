package app.explain

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.view.WindowInsets
import android.view.WindowManager
import android.view.inputmethod.InputMethodManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger

/** The floating card (assets/card.html), over the app the text was selected in. */
class CardActivity : Activity() {
    private val answers = ConcurrentHashMap<Int, Answer>()
    private val next = AtomicInteger()
    private lateinit var web: WebView
    private var voice: TextToSpeech? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false)
        if (prefs.getBoolean("eink", false)) {
            // Gray over the page and animations leave ghosts on e-ink.
            window.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
            window.setWindowAnimations(0)
        }
        web = WebView(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            // The page is the app's own and needs nothing from the network: OpenRouter is asked from Kotlin.
            settings.blockNetworkLoads = true
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true
            }
            addJavascriptInterface(Bridge(), "Native")
        }
        val root = FrameLayout(this).apply { addView(web) }
        // Clear of the status bar, the camera and the keyboard.
        if (Build.VERSION.SDK_INT < 30) root.fitsSystemWindows = true
        else root.setOnApplyWindowInsetsListener { view, insets ->
            val i = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout() or WindowInsets.Type.ime())
            view.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsets.CONSUMED
        }
        root.setOnClickListener { finish() }
        setContentView(root)
        web.loadUrl("file:///android_asset/card.html")
    }

    override fun onDestroy() {
        answers.values.forEach { it.stop() }
        voice?.shutdown()
        web.destroy()
        super.onDestroy()
    }

    /** Reads `text` aloud with the phone's voice, which is started the first time. */
    private fun speak(text: String, language: String) {
        val say = { tts: TextToSpeech ->
            tts.language = Locale.forLanguageTag(language)
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "card")
        }
        voice?.let { say(it); return }
        voice = TextToSpeech(this) { status ->
            if (status == TextToSpeech.SUCCESS) runOnUiThread { voice?.let { say(it) } }
        }
    }

    private val prefs get() = getSharedPreferences("explain", MODE_PRIVATE)

    /** What the card can ask of the app. The key goes in, and never back to the page. */
    inner class Bridge {
        @JavascriptInterface
        fun selected(): String =
            if (intent.action == Intent.ACTION_PROCESS_TEXT) intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()?.trim().orEmpty() else ""

        @JavascriptInterface
        fun hasKey(): Boolean = !prefs.getString("key", "").isNullOrEmpty()

        @JavascriptInterface
        fun saveKey(key: String) = prefs.edit().putString("key", key.trim()).apply()

        @JavascriptInterface
        fun ask(effort: String, limit: Int, system: String, prompt: String): Int {
            val id = next.incrementAndGet()
            answers[id] = Answer(prefs.getString("key", "").orEmpty(), effort, limit, system, prompt)
            return id
        }

        @JavascriptInterface
        fun progress(id: Int): String = answers[id]?.progress() ?: """{"text":"","done":true,"error":"Ask again."}"""

        @JavascriptInterface
        fun copy(text: String) = runOnUiThread {
            getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Fukidashi", text))
        }

        @JavascriptInterface
        fun say(text: String, language: String) = runOnUiThread { speak(text, language) }

        @JavascriptInterface
        fun hideKeyboard() = runOnUiThread {
            getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(web.windowToken, 0)
        }

        @JavascriptInterface
        fun eink(): Boolean = prefs.getBoolean("eink", false)

        /** The window changes too, so the card opens again. */
        @JavascriptInterface
        fun setEink(on: Boolean) = runOnUiThread {
            prefs.edit().putBoolean("eink", on).apply()
            recreate()
        }

        @JavascriptInterface
        fun close() = runOnUiThread { finish() }
    }
}
