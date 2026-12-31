"""A stand-in for OpenRouter, for tests: python3 -I tools/standin.py PORT"""
import http.server, json, sys, time

DEEP = """# 頼まれた: passive, past
1. 頼む: to ask, to request
2. 頼ま + れる → 頼まれる: to be asked. For a godan verb, the final u sound becomes a (む → ま), then れる is added.
3. 頼まれる → 頼まれた: was asked. る becomes た.
= The person who receives the request is the subject, left unsaid: "(you) were asked". What was requested takes を, dropped here as often in speech: 説得(を)頼まれた.
- 友達に手伝いを頼まれた。 | I was asked by a friend to help.
- 先生に名前を呼ばれた。 | The teacher called my name.

# やめさせる: causative
1. やめる: to quit
2. やめ + させる → やめさせる: to make someone quit. For an ichidan verb, る drops and させる is added.
= The causative can mean "make" or "let". Next to 説得 (persuasion), it is clearly "make".
- 子供に野菜を食べさせる。 | I make my child eat vegetables.
- 少し考えさせて。 | Let me think a little.

# ～ように: content of a request
1. やめさせる + ように: a verb in the dictionary form or the ない form, then ように
= ように reports what was asked without quoting it. It comes last because the speaker asks the question first, then adds the detail. The usual order is やめさせるように頼まれた？
- 早く寝るように言われた。 | I was told to go to bed early.
- 誰にも言わないように頼んだ。 | I asked them not to tell anyone."""


class H(http.server.BaseHTTPRequestHandler):
    tried = 0
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        p = body["messages"][1]["content"]
        if "Translate the line" in p:
            # The first time, the line back in Japanese, as gpt-oss sometimes does.
            H.tried += 1
            t = "高齢の運転手の踏み間違いによる事故" if H.tried == 1 else "Accidents caused by elderly drivers mistaking the pedals"
        elif "Explain the line" in p:
            t = "高齢ドライバー (こうれいドライバー): elderly driver; a set phrase in the news.\n踏みまちがえ (ふみまちがえ): stepping on the wrong pedal; noun from 踏みまちがえる.\n事故 (じこ): accident."
        elif "Explain in depth" in p:
            t = DEEP
        else:
            t = "A clipped, headline-like noun phrase. " * 6
        print(self.path, body["model"], H.tried, flush=True)
        self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.end_headers()
        for i in range(0, len(t), 8):
            self.wfile.write(b"data: " + json.dumps({"choices": [{"delta": {"content": t[i:i+8]}}]}).encode() + b"\n\n"); self.wfile.flush(); time.sleep(.02)
        self.wfile.write(b"data: [DONE]\n\n")

http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
