const site = new URLSearchParams(location.search).get("site");
const $ = id => document.getElementById(id);
const count = key => chrome.runtime.sendMessage({ al7al: "count", key, site });

chrome.storage.local.get(["plan", "locks", "lock"]).then(({ plan, locks = {}, lock: old }) => {
  const lock = locks[site] || (old?.sites.includes(site) ? old : null);
  const locked = lock?.until > Date.now();
  if (!locked && !plan?.sites.includes(site)) return;
  $("task").textContent = (locked ? lock.task : plan.task) || "إنت كنت ناوي تعمل إيه؟";
  count("stopped");
  if (locked) {
    $("tip").textContent = lock.tip;
    $("end").textContent = "مقفول لحد " + new Date(lock.until).toLocaleString("ar-EG");
    return;
  }
  let left = plan.wait;
  $("open").hidden = false;
  const tick = () => {
    $("open").textContent = left > 0 ? `استنى ${left}` : "افتح 5 دقايق";
    $("open").disabled = left > 0;
    if (left-- > 0) setTimeout(tick, 1000);
  };
  tick();
});

$("start").onclick = async () => {
  await chrome.storage.local.set({ task: $("task").textContent });
  location.href = "focus.html";
};
$("back").onclick = async () => { await count("back"); $("back").textContent = "برافو، اقفل التاب"; $("back").disabled = true; };
$("open").onclick = async () => { await count("opened"); location.href = "https://" + site; };

chrome.storage.local.get("exp").then(({ exp }) => {
  const tips = ["ابدأ بـ 5 دقايق بس من المهمة", "الموبايل في أوضة تانية وإنت شغال", "اكتب مهمة واحدة وحدد ميعادها", "اعمل بديل بتحبه: مشي، قراية، مكالمة"];
  if (exp) $("end").before(Object.assign(document.createElement("p"), { textContent: "تجربة الأسبوع: " + tips[exp.m] }));
});
