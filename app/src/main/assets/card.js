"use strict";
// The prompts are Terebi's (src-tauri/src/ask.rs), for a line of manga instead of an anime's.
// The translation is asked on its own, so it's always there and always first.

const $ = (id) => document.getElementById(id);
const SYSTEM =
  "You help someone learn Japanese by reading manga and other texts in Japanese. You are given one line, without the page around it: " +
  "don't invent a scene for it. The line may have been read by OCR; if a character is clearly misread, go by the likely one and say so. " +
  "Write plain text, with no headings, tables or Markdown.";
/** How hard the model thinks (billed, though never shown): a translation needs next to none. */
const TRANSLATING = "minimal";
const EXPLAINING = "low";
const MORE = {
  gist: "Give me just the gist of the line: the important part of what it says, in a sentence or two.",
  breakdown:
    "Break the line down for me: every word, particle and ending in it, in order, one per line, each as " +
    '"part (reading): what it is and does", with the reading in hiragana for words with kanji. Trace each ' +
    "conjugated form back to its dictionary form, step by step. Keep it under 200 words.",
  nuance:
    "Tell me why the line is put the way it is: its tone, how polite or casual it is, and anything cultural in " +
    "how it’s said. Keep it under 120 words.",
};

/** On an e-reader: each answer is shown once, whole, as every refresh of the screen is slow. */
const eink = Native.eink();
document.documentElement.classList.toggle("eink", eink);

const line = Native.selected().split(/\s*\n\s*/).join(" ");
const context = `I’m reading in Japanese.\n\nThe line:\n<line>${line}</line>\n\n`;
/** What's been answered about the line: its translation, its notes, and the buttons' answers. */
let kept = { tr: "", notes: "", more: {} };
/** The questions typed and buttons pressed, with their answers. */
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
function ask(prompt, onText, effort = EXPLAINING) {
  const id = Native.ask(effort, SYSTEM, prompt);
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
  let answer = await ask(prompt, show, TRANSLATING);
  // The model sometimes gives the line back in standard Japanese: ask once more.
  if (isJapanese(answer)) answer = await ask(`${prompt} The answer must be written in English.`, show, TRANSLATING);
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

/** The line and its explanation, for a question about them. */
const explained = () => `${context}You explained the line to me like this:\n<explanation>\n${kept.tr}\n${kept.notes}\n</explanation>\n\n`;

async function askMore(label, kind) {
  if (busy) return;
  const item = { q: label, a: "", kind };
  const earlier = thread.filter((t) => t.a && !t.kind)
    .map((t) => `I then asked:\n<question>${t.q}</question>\nYou answered:\n<answer>\n${t.a}\n</answer>\n\n`).join("");
  thread.push(item);
  const q = add($("thread"), "p", "q", label);
  const a = add($("thread"), "p", "a wait", "Asking…");
  const show = (text) => { if (text) { say(a, text.trim(), "a"); follow(q); } };
  setBusy(true);
  q.scrollIntoView({ block: "start" });
  try {
    if (kind && kept.more[kind]) item.a = kept.more[kind];
    else item.a = await ask(kind
      ? `${explained()}${MORE[kind]} Answer directly in English, for a learner.`
      : `${explained()}${earlier}Now I ask:\n<question>${label}</question>\n\nAnswer the question directly in English, for a learner, in under 120 words.`, show);
    show(item.a);
    if (kind) { kept.more[kind] = item.a; keep(); }
  } catch (e) {
    item.failed = true;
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

/** Keeps an answer in view as it's written, without pushing its question off the top. */
function follow(q) {
  const top = q.offsetTop - $("scroll").offsetTop - 8;
  $("scroll").scrollTop = Math.min(top, $("scroll").scrollHeight);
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

function setBusy(now) {
  busy = now;
  for (const b of document.querySelectorAll("[data-kind]")) b.disabled = now || thread.some((t) => t.kind === b.dataset.kind && !t.failed);
  $("ask").querySelector("button").disabled = now || !$("question").value.trim();
}

function ready() {
  $("more").hidden = $("ask").hidden = false;
  setBusy(false);
}

async function start() {
  $("setup").hidden = $("einkrow").hidden = $("keyform").hidden = true;
  $("answer").hidden = false;
  say($("line"), line);
  const before = readKept().find((a) => a.line === line);
  if (before) {
    kept = { tr: before.tr, notes: before.notes, more: before.more || {} };
    say($("tr"), kept.tr);
    showNotes(kept.notes);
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

for (const b of document.querySelectorAll("[data-copy]")) {
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>';
  b.onclick = () => {
    if (b.dataset.copy === "tr" && !kept.tr) return;
    Native.copy(b.dataset.copy === "line" ? line : kept.tr);
    b.classList.add("did");
    setTimeout(() => b.classList.remove("did"), 600);
  };
}
for (const b of document.querySelectorAll("[data-say]")) {
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm7-.17v6.34L7.83 13H5v-2h2.83L10 8.83zM16.5 12A4.5 4.5 0 0 0 14 7.97v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z"/></svg>';
  b.onclick = () => b.dataset.say === "line" ? Native.say(line, "ja-JP") : kept.tr && Native.say(kept.tr, "en-US");
}
for (const b of document.querySelectorAll("[data-kind]")) b.onclick = () => askMore(b.textContent, b.dataset.kind);
$("question").oninput = () => setBusy(busy);
$("ask").onsubmit = (e) => {
  e.preventDefault();
  const q = $("question").value.trim();
  if (!q || busy) return;
  $("question").value = "";
  $("question").blur();
  Native.hideKeyboard();
  askMore(q);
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
