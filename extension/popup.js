const $ = id => document.getElementById(id);
if (typeof FORM_URL !== "undefined" && FORM_URL) { $("form").href = FORM_URL; $("form").hidden = false; }
async function show() {
  const { locks = {}, days = {} } = await chrome.storage.local.get(["locks", "days"]);
  $("score").textContent = `انتصارات النهارده: ${days[new Date().toDateString()] || 0}`;
  $("status").textContent = Object.entries(locks).filter(([, l]) => l.until > Date.now())
    .map(([site, l]) => `🔒 ${site} لحد ${new Date(l.until).toLocaleString("ar-EG")}`).join("\n");
  $("status").style.whiteSpace = "pre-line";
}
show();
let sure = false;
$("go").onclick = async () => {
  const sites = [...document.querySelectorAll("input:checked")].map(i => i.value);
  const other = $("other").value.trim();
  if (other) sites.push(other);
  if (!sites.length) return $("msg").textContent = "اختار موقع الأول.";
  if (!sure) { sure = true; return $("go").textContent = "متأكد؟ مش هتقدر تلغي. دوس تاني"; }
  await chrome.runtime.sendMessage({ al7al: "lock", sites, hours: $("hours").value, tip: $("tip").value, task: $("task").value });
  $("msg").textContent = "تم. يلا على شغلك.";
  $("go").disabled = true;
  show();
};
const reset = () => { sure = false; $("go").disabled = false; $("go").textContent = "اقفل"; };
document.oninput = reset;
