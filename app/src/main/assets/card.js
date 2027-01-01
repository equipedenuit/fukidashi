"use strict";
// The prompts are Terebi's (src-tauri/src/ask.rs), for a line of manga instead of an anime's.
// The translation is asked on its own, so it's always there and always first.

const $ = (id) => document.getElementById(id);
const ROLE =
  "You help someone learn Japanese by reading manga and other texts in Japanese. You are given one line, without the page around it: " +
  "don't invent a scene for it. The line may have been read by OCR; if a character is clearly misread, go by the likely one and say so. ";
const SYSTEM = ROLE + "Write plain text, with no headings, tables or Markdown.";
/** The grammar's own form, which showDeep reads. */
const deepSystem = () => ROLE + "Follow the form you are given exactly, with no other Markdown. " +
  `Go by this reference; it does not list everything, some of its patterns may not be in the line, and nothing you say may contradict it.\n\n<reference>\n${reference(line)}\n</reference>`;
/** How hard the model thinks (billed, though never shown): a translation needs next to none. */
const TRANSLATING = "minimal";
const EXPLAINING = "low";
/** The longest answers, in tokens, the hidden thinking included: OpenRouter sets their price aside. */
const SHORT = 3000;
const LONG = 8000;

/** On an e-reader: each answer is shown once, whole, as every refresh of the screen is slow. */
const eink = Native.eink();
document.documentElement.classList.toggle("eink", eink);

const line = Native.selected().split(/\s*\n\s*/).join(" ");
const context = `I’m reading in Japanese.\n\nThe line:\n<line>${line}</line>\n\n`;
/** What's been answered about the line: its translation, its notes, and its grammar if that was asked for. */
let kept = { tr: "", notes: "", deep: "" };
/** The questions asked, with their answers. */
const thread = [];
let busy = false;

// ---- answers kept on the phone, so asking about a line again is instant and free ----

const KEEP = 200;
function readKept() {
  try { return JSON.parse(localStorage.getItem("answers.4")) || []; } catch { return []; }
}
function keep() {
  const all = readKept().filter((a) => a.line !== line);
  all.unshift({ line, ...kept });
  try { localStorage.setItem("answers.4", JSON.stringify(all.slice(0, KEEP))); } catch {}
}

// ---- asking --------------------------------------------------------------------------

/** The whole answer to `prompt`; `onText` hears it as it's written. */
function ask(prompt, onText, { effort = EXPLAINING, limit = SHORT, system = SYSTEM } = {}) {
  const id = Native.ask(effort, limit, system, prompt);
  return new Promise((resolve, reject) => {
    const tick = () => {
      const r = JSON.parse(Native.progress(id));
      if (r.error) return reject(new Error(r.error));
      if (!eink || r.done) onText(r.text);
      if (r.done) resolve(r.text.trim()); else setTimeout(tick, 80);
    };
    tick();
  });
}

/** Whether `text` is Japanese rather than a translation (which may quote a word or two). */
function isJapanese(text) {
  const japanese = (text.match(/[぀-ヿ㐀-鿿]/g) || []).length;
  const latin = (text.match(/[a-z]/gi) || []).length;
  return japanese > latin;
}

async function translate() {
  const prompt = context + "Translate the line into natural English that keeps its tone. Answer with the English translation alone: no Japanese, no reading, no note.";
  const show = (text) => { if (text && !isJapanese(text)) say($("tr"), text.trim()); };
  let answer = await ask(prompt, show, { effort: TRANSLATING });
  // The model sometimes gives the line back in standard Japanese: ask once more.
  if (isJapanese(answer)) answer = await ask(`${prompt} The answer must be written in English.`, show, { effort: TRANSLATING });
  if (isJapanese(answer)) throw new Error("The model did not translate the line. Try again.");
  say($("tr"), answer);
  kept.tr = answer;
}

async function explain() {
  const prompt = context +
    "Explain the line for a learner, in English. Give, one per line, the words, grammar and expressions a learner might trip on, each as " +
    '"term (reading): explanation", with the reading in hiragana for words with kanji. Leave out what a beginner already knows. ' +
    "Give just these learning notes: I already have the translation, and don't repeat the line. Keep it under 140 words.";
  kept.notes = await ask(prompt, showNotes);
  showNotes(kept.notes);
}

/** Every grammar point of the line, taken apart. Asked for with the button, then kept with the line. */
async function deepDive() {
  if (busy) return;
  const prompt = context +
    "Explain in depth, in English, how each grammar point of the line works: every conjugation or auxiliary, and every pattern or particle whose use " +
    "is worth explaining. A pattern made of several parts, such as なきゃよかった or んじゃないかと思う, is one point. Leave out plain vocabulary, and particles in their most basic use. Take the points in the order of the line, without repeating one.\n\n" +
    "Write each point in exactly this form:\n" +
    "# the form as it is in the line: the name of the grammar point\n" +
    "1. dictionary form: meaning\n" +
    "2. how the next form is made, as A + B → C: what it means, and the rule that makes it\n" +
    "(as many numbered steps as it takes to reach the form in the line; for a pattern, what it attaches to and in which form)\n" +
    "= Two to four short sentences: what the point does in this line, why this form was chosen, its nuance, and anything left out or inverted. " +
    "Name a similar form it could be confused with, if there is one.\n" +
    "- a short, natural Japanese sentence using the same point | its English translation\n" +
    "- a second one | its English translation\n\n" +
    "For example, a point can begin like this:\n" +
    "# 頼まれた: passive, past\n" +
    "1. 頼む: to ask, to request\n" +
    "2. 頼ま + れる → 頼まれる: to be asked. For a godan verb, the final u sound becomes a (む → ま), then れる is added.\n" +
    "3. 頼まれる → 頼まれた: was asked. る becomes た.\n\n" +
    "Be exact: state rules as a good textbook does, and leave out any you are not sure of. Do not say where a word or an ending comes from unless the reference does. Each numbered step must be a real form. " +
    "Say what an inversion or an omission really goes with, by giving the usual order or the full form in Japanese. " +
    "Use plain words a learner knows, not linguists' terms, and only examples a native speaker would say, each with the same point in it.\n\n" +
    "Write nothing before the first point or after the last. If the line has no grammar to explain, say so in one sentence instead.";
  $("dive").hidden = true;
  setBusy(true);
  showDeep("");
  // The grammar comes up to the top of the card once there's enough of it, then the scroll is the reader's.
  let up = false;
  const show = (text) => {
    showDeep(text);
    if (!up) up = follow($("deep"));
  };
  try {
    kept.deep = await ask(prompt, show, { limit: LONG, system: deepSystem() });
    showDeep(kept.deep);
    keep();
  } catch (e) {
    $("deep").textContent = "";
    add($("deep"), "p", "err", e.message);
    $("dive").hidden = false;
  }
  setBusy(false);
}

/** The line and its explanation, for a question about them. */
const explained = () => `${context}You explained the line to me like this:\n<explanation>\n${kept.tr}\n${kept.notes}\n${kept.deep}\n</explanation>\n\n`;

async function askQuestion(question) {
  if (busy) return;
  const earlier = thread.filter((t) => t.a)
    .map((t) => `I then asked:\n<question>${t.q}</question>\nYou answered:\n<answer>\n${t.a}\n</answer>\n\n`).join("");
  const item = { q: question, a: "" };
  thread.push(item);
  const q = add($("thread"), "p", "q", question);
  const a = add($("thread"), "p", "a wait", "Asking…");
  const show = (text) => { if (text) { say(a, text.trim(), "a"); follow(q); } };
  setBusy(true);
  q.scrollIntoView({ block: "start" });
  try {
    item.a = await ask(`${explained()}${earlier}Now I ask:\n<question>${question}</question>\n\nAnswer the question directly in English, for a learner, in under 120 words.`, show);
    show(item.a);
  } catch (e) {
    say(a, e.message, "err");
  }
  setBusy(false);
}

// ---- the card ------------------------------------------------------------------------

function add(parent, tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return parent.appendChild(el);
}

function say(el, text, className) {
  if (className !== undefined) el.className = className;
  el.textContent = text;
}

/** Keeps an answer in view as it's written, without pushing its question off the top. Says whether that's at the top. */
function follow(q) {
  const top = q.offsetTop - $("scroll").offsetTop - 8;
  $("scroll").scrollTop = Math.min(top, $("scroll").scrollHeight);
  return $("scroll").scrollTop >= top - 1;
}

/** "term (reading): note" lines. */
function showNotes(text) {
  const box = $("notes");
  box.textContent = "";
  const rows = text.split("\n").map((r) => r.trim().replace(/^([-•・*]|\d+\.)\s+/, "")).filter(Boolean);
  if (!rows.length) return void add(box, "p", "wait", "Explaining…");
  const list = add(box, "dl", "", "");
  for (const row of rows) {
    // Japanese puts nothing after its full-width colon: 食べる（たべる）：…
    const m = /^(.{1,48}?)\s*(?::\s+|：\s*)(.+)$/.exec(row);
    if (m) add(list, "dt", "", m[1]).lang = "ja";
    add(list, "dd", m ? "" : "solo", m ? m[2] : row);
  }
}

/** The grammar points, in the form deepDive asks for: "# title", "1. step", "= how it works here", "- example | translation". */
function showDeep(text) {
  const box = $("deep");
  box.textContent = "";
  const rows = text.split("\n").map((r) => r.trim().replace(/\*/g, "")).filter(Boolean);
  if (!rows.length) return void add(box, "p", "wait", "Explaining…");
  let last = "";
  for (const row of rows) {
    const [, mark, said] = /^(#+|\d+\.|=|[-•])\s*(.*)$/.exec(row) || [, "", row];
    const kind = !mark ? "" : mark[0] === "#" ? "point" : mark === "=" ? "here" : /\d/.test(mark) ? "step" : "example";
    if (kind !== last && kind === "step") add(box, "h3", "", "How it is built");
    if (kind !== last && kind === "here") add(box, "h3", "", "How it works here");
    if (kind !== last && kind === "example") add(box, "h3", "", "Examples");
    last = kind;
    if (kind === "point") {
      add(box, "h2", "", said.replace(/^\d+\.\s*/, ""));
    } else if (kind === "step") {
      // The form, then what it means and why.
      const m = /^(.{1,60}?)\s*(?::\s+|：\s*)(.+)$/.exec(said);
      const p = add(box, "p", "step", "");
      if (m) add(p, "b", "", `${mark} ${m[1]}`).lang = "ja";
      add(p, "span", "", m ? m[2] : `${mark} ${said}`);
    } else if (kind === "example") {
      const [ja, en] = said.split(/\s*[|｜]\s*/);
      const p = add(box, "p", "example", "");
      add(p, "b", "", ja).lang = "ja";
      if (en) add(p, "span", "", en);
    } else {
      add(box, "p", "", said);
    }
  }
}

function setBusy(now) {
  busy = now;
  $("dive").disabled = now;
  $("ask").querySelector("button").disabled = now || !$("question").value.trim();
}

function ready() {
  $("ask").hidden = false;
  $("dive").hidden = !!kept.deep;
  setBusy(false);
}

async function start() {
  $("setup").hidden = $("einkrow").hidden = $("keyform").hidden = true;
  $("answer").hidden = false;
  say($("line"), line);
  const before = readKept().find((a) => a.line === line);
  if (before) {
    kept = { tr: before.tr, notes: before.notes, deep: before.deep || "" };
    say($("tr"), kept.tr);
    showNotes(kept.notes);
    if (kept.deep) showDeep(kept.deep);
    return ready();
  }
  say($("tr"), "…");
  showNotes("");
  const [tr, notes] = await Promise.allSettled([
    translate().catch((e) => { say($("tr"), e.message, "err"); throw e; }),
    explain().catch((e) => { $("notes").textContent = ""; add($("notes"), "p", "err", e.message); throw e; }),
  ]);
  if (tr.status === "fulfilled" && notes.status === "fulfilled") {
    keep();
    ready();
  }
}

function setup() {
  $("answer").hidden = true;
  $("setup").hidden = $("einkrow").hidden = $("keyform").hidden = false;
  $("eink").checked = eink;
  say($("setup"), Native.hasKey()
    ? "Select Japanese text in any app, then choose Fukidashi in the menu. To change the OpenRouter API key, enter another one below."
    : "Enter an OpenRouter API key. It is stored only on this device.");
}

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const COPY = svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>');
const LISTEN = svg('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11"/>');
const DONE = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
for (const b of document.querySelectorAll("[data-copy]")) {
  b.innerHTML = COPY;
  b.onclick = () => {
    if (b.dataset.copy === "tr" && !kept.tr) return;
    Native.copy(b.dataset.copy === "line" ? line : kept.tr);
    b.innerHTML = DONE;
    b.classList.add("did");
    setTimeout(() => { b.innerHTML = COPY; b.classList.remove("did"); }, 1200);
  };
}
for (const b of document.querySelectorAll("[data-say]")) {
  b.innerHTML = LISTEN;
  b.onclick = () => b.dataset.say === "line" ? Native.say(line, "ja-JP") : kept.tr && Native.say(kept.tr, "en-US");
}
$("dive").onclick = deepDive;
$("question").oninput = () => setBusy(busy);
$("ask").onsubmit = (e) => {
  e.preventDefault();
  const q = $("question").value.trim();
  if (!q || busy) return;
  $("question").value = "";
  $("question").blur();
  Native.hideKeyboard();
  askQuestion(q);
};
$("eink").onchange = () => Native.setEink($("eink").checked);
$("keyform").onsubmit = (e) => {
  e.preventDefault();
  const key = $("key").value.trim();
  if (!key) return;
  Native.saveKey(key);
  $("key").value = "";
  $("key").blur();
  Native.hideKeyboard();
  line ? start() : setup();
};
// A touch beside the card closes it.
document.addEventListener("click", (e) => { if (e.target === document.body || e.target === document.documentElement) Native.close(); });

line && Native.hasKey() ? start() : setup();
