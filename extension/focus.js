const $ = id => document.getElementById(id);
const store = chrome.storage.local;
if (typeof FORM_URL !== "undefined" && FORM_URL) { $("form").href = FORM_URL; $("form").hidden = false; }
let mins = 5, focus = null, busy = false;

function draw() {
  const total = (focus?.mins || mins) * 60;
  const left = focus ? Math.max(0, Math.round((focus.end - Date.now()) / 1000)) : total;
  $("time").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  $("ring").style.setProperty("--done", `${100 - (left / total) * 100}%`);
  $("start").hidden = !!focus;
  $("stop").hidden = !focus;
  document.title = focus ? $("time").textContent : "جلسة تركيز";
}

async function finish(success, message) {
  busy = true;
  mins = nextMinutes(focus.mins, success);
  focus = null;
  await store.set({ mins, focus: null });
  if (success) await chrome.runtime.sendMessage({ al7al: "count", key: "wins" });
  $("msg").textContent = `${message} الجلسة الجاية ${mins} دقيقة.`;
  busy = false;
  draw();
}

$("start").onclick = async () => {
  focus = { mins, end: Date.now() + mins * 60000 };
  await store.set({ focus, task: $("task").value });
  $("msg").textContent = "سيب التاب مفتوح وروح لمهمتك.";
  draw();
};
$("stop").onclick = () => finish(false, "ولا يهمك، نصغرها.");

async function init() {
  const saved = await store.get(["mins", "focus", "task"]);
  mins = saved.mins || 5;
  $("task").value = saved.task || "";
  // جلسة خلصت من زمان والصفحة مقفولة ما تتحسبش
  focus = saved.focus && Date.now() - saved.focus.end < 10 * 60000 ? saved.focus : null;
  draw();
  setInterval(() => {
    if (busy) return;
    if (focus && Date.now() >= focus.end) return finish(true, "🎉 خلصتها. خد 5 دقايق راحة بعيد عن الشاشة.");
    draw();
  }, 500);
}
init();
