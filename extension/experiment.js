const METHODS = [
  { why: "المهمة تقيلة", tip: "ابدأ بـ 5 دقايق بس من المهمة" },
  { why: "المشتت قريب مني", tip: "الموبايل في أوضة تانية وإنت شغال" },
  { why: "مش عارف أبدأ بإيه", tip: "اكتب مهمة واحدة وحدد ميعادها" },
  { why: "بفتح من غير تفكير", tip: "اعمل بديل بتحبه: مشي، قراية، مكالمة" }
];
const box = document.getElementById("exp");
const dayOf = start => Math.round((new Date(new Date().toDateString()) - new Date(start)) / 86400000) + 1;
const done = e => Object.values(e.answers).filter(Boolean).length;
const el = (tag, text, click) => {
  const n = document.createElement(tag); n.textContent = text; if (click) n.onclick = click;
  box.append(n); return n;
};
const start = async m => {
  await chrome.storage.local.set({ exp: { m, start: new Date().toDateString(), answers: {} } });
  render();
};

async function render() {
  const { exp, history = [] } = await chrome.storage.local.get(["exp", "history"]);
  box.textContent = "";
  if (!exp) {
    el("b", "تجربة أسبوع: إيه أكتر سبب بيشتتك؟");
    METHODS.forEach((x, i) => el("button", x.why, () => start(i)));
  } else if (dayOf(exp.start) > 7) {
    const n = done(exp), worked = n >= 4;
    el("b", `خلص الأسبوع: التزمت ${n} من 7`);
    el("button", worked ? "ثبتها أسبوع كمان" : "جرب طريقة تانية", async () => {
      history.push({ method: exp.m, done: n });
      await chrome.storage.local.set({ history });
      start(worked ? exp.m : (exp.m + 1) % METHODS.length);
    });
  } else {
    const today = new Date().toDateString();
    el("b", `يوم ${dayOf(exp.start)} من 7: ${METHODS[exp.m].tip}`);
    if (today in exp.answers) el("p", "اتسجل. نشوفك بكرة.");
    else [["عملتها النهارده", true], ["معملتهاش", false]].forEach(([t, v]) => el("button", t, async () => {
      exp.answers[today] = v;
      await chrome.storage.local.set({ exp });
      render();
    }));
  }
  if (history.length) el("button", "انسخ نتيجتي للاستفتاء", e => {
    navigator.clipboard.writeText(history.map(h => `${METHODS[h.method].why}: ${h.done}/7`).join("\n"));
    e.target.textContent = "اتنسخت";
  });
}
render();
