"""A stand-in for OpenRouter, for tests: python3 -I tools/standin.py PORT"""
import http.server, json, sys, time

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
        else:
            t = "A clipped, headline-like noun phrase. " * 6
        print(self.path, body["model"], H.tried, flush=True)
        self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.end_headers()
        for i in range(0, len(t), 8):
            self.wfile.write(b"data: " + json.dumps({"choices": [{"delta": {"content": t[i:i+8]}}]}).encode() + b"\n\n"); self.wfile.flush(); time.sleep(.02)
        self.wfile.write(b"data: [DONE]\n\n")

http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
