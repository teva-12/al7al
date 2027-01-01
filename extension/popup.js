const $ = id => document.getElementById(id);
if (FORM_URL) { $("form").href = FORM_URL; $("form").hidden = false; }
let sure = false;
$("go").onclick = async () => {
  const sites = [...document.querySelectorAll("input:checked")].map(i => i.value);
  if (!sites.length) return $("msg").textContent = "اختار موقع الأول.";
  if (!sure) { sure = true; return $("go").textContent = "متأكد؟ مش هتقدر تلغي. دوس تاني"; }
  await chrome.runtime.sendMessage({ al7al: "lock", sites, hours: $("hours").value, tip: $("tip").value });
  $("msg").textContent = "اتقفل ✅"; $("go").disabled = true;
};
document.onchange = () => { sure = false; $("go").disabled = false; $("go").textContent = "اقفل"; };
