const site = new URLSearchParams(location.search).get("site");
const $ = id => document.getElementById(id);
const count = key => chrome.runtime.sendMessage({ al7al: "count", key, site });

chrome.storage.local.get("plan").then(({ plan }) => {
  if (!plan?.sites.includes(site)) return;
  $("task").textContent = plan.task;
  count("stopped");
  let left = plan.wait;
  const tick = () => {
    $("open").textContent = left > 0 ? `استنى ${left}` : "افتح 5 دقايق";
    $("open").disabled = left-- > 0;
    if (left >= -1) setTimeout(tick, 1000);
  };
  tick();
});

$("back").onclick = async () => { await count("back"); $("back").textContent = "برافو، اقفل التاب وكمل"; $("back").disabled = true; };
$("open").onclick = async () => { await count("opened"); location.href = "https://" + site; };
