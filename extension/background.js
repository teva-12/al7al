const clean = s => String(s).toLowerCase().replace(/^https?:\/\/|^www\.|\/.*$/g, "");

async function apply() {
  const { plan, passes = {} } = await chrome.storage.local.get(["plan", "passes"]);
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  const sites = (plan?.sites || []).filter(s => !(passes[s] > Date.now()));
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: old.map(r => r.id),
    addRules: sites.map((s, i) => ({
      id: i + 1,
      action: { type: "redirect", redirect: { extensionPath: "/blocked.html?site=" + s } },
      condition: { requestDomains: [s], resourceTypes: ["main_frame"] }
    }))
  });
}

async function handle(msg) {
  const { stats = { stopped: 0, back: 0, opened: 0 }, passes = {} } = await chrome.storage.local.get(["stats", "passes"]);
  if (msg.al7al === "plan") {
    const sites = [...new Set((msg.plan.sites || []).map(clean))].filter(s => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s)).slice(0, 20);
    const wait = Math.min(60, Math.max(5, Number(msg.plan.wait) || 10));
    await chrome.storage.local.set({ plan: { sites, wait, task: String(msg.plan.task || "") }, passes: {} });
    await apply();
  } else if (msg.al7al === "count") {
    stats[msg.key]++;
    if (msg.key === "opened") {
      passes[msg.site] = Date.now() + 5 * 60000;
      chrome.alarms.create("restore-" + msg.site, { when: passes[msg.site] + 1000 });
    }
    await chrome.storage.local.set({ stats, passes });
    await apply();
  }
  return stats;
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => { handle(msg).then(reply); return true; });
chrome.alarms.onAlarm.addListener(apply);
