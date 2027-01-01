const clean = s => String(s).toLowerCase().replace(/^(https?:\/\/)?(www\.)?|\/.*$/g, "");
const valid = list => [...new Set((list || []).map(clean))].filter(s => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s)).slice(0, 20);

async function blockedSites() {
  const { plan, passes = {} } = await chrome.storage.local.get(["plan", "passes"]);
  const locked = Object.keys(await activeLocks());
  const soft = (plan?.sites || []).filter(s => !(passes[s] > Date.now()));
  return [...new Set([...locked, ...soft])];
}
// قفل مستقل لكل موقع، عشان مدة موقع ما تتفرضش على غيره
async function activeLocks() {
  const { locks = {}, lock } = await chrome.storage.local.get(["locks", "lock"]);
  for (const s of lock?.sites || []) locks[s] ??= lock; // ترقية من النسخة القديمة
  return Object.fromEntries(Object.entries(locks).filter(([, l]) => l.until > Date.now()));
}
const page = site => "/blocked.html?site=" + site;

async function apply() {
  const sites = await blockedSites();
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: old.map(r => r.id),
    addRules: sites.map((s, i) => ({
      id: i + 1,
      action: { type: "redirect", redirect: { extensionPath: page(s) } },
      condition: { requestDomains: [s], resourceTypes: ["main_frame"] }
    }))
  });
}

// يمسك التابات المفتوحة والتنقل جوه الموقع
async function guard(tab, url) {
  if (!url?.startsWith("http")) return;
  const host = new URL(url).hostname;
  const site = (await blockedSites()).find(s => host === s || host.endsWith("." + s));
  if (site) await chrome.tabs.update(tab, { url: chrome.runtime.getURL(page(site)) });
}
const guardAll = async () => { for (const t of await chrome.tabs.query({})) await guard(t.id, t.url); };

async function handle(msg) {
  const { stats = { stopped: 0, back: 0, opened: 0 }, passes = {} } =
    await chrome.storage.local.get(["stats", "passes"]);
  if (msg.al7al === "plan") {
    const wait = Math.min(60, Math.max(5, Number(msg.plan.wait) || 10));
    await chrome.storage.local.set({ plan: { sites: valid(msg.plan.sites), wait, task: String(msg.plan.task || "") }, passes: {} });
    await apply(); await guardAll();
  } else if (msg.al7al === "lock") {
    const locks = await activeLocks();
    const until = Date.now() + Math.min(720, Math.max(1, Number(msg.hours) || 1)) * 3600000;
    for (const site of valid(msg.sites)) {
      // القفل الشغال يطول بس، ما يقصرش
      if (!(locks[site]?.until >= until)) locks[site] = { until, tip: String(msg.tip || ""), task: String(msg.task || "") };
      chrome.alarms.create("unlock-" + site, { when: locks[site].until + 1000 });
    }
    await chrome.storage.local.set({ locks });
    await chrome.storage.local.remove("lock");
    await apply(); await guardAll();
  } else if (msg.al7al === "count") {
    stats[msg.key] = (stats[msg.key] || 0) + 1;
    if (msg.key === "wins") {
      const { days = {} } = await chrome.storage.local.get("days");
      const today = new Date().toDateString();
      days[today] = (days[today] || 0) + 1;
      await chrome.storage.local.set({ days });
    }
    if (msg.key === "opened") {
      passes[msg.site] = Date.now() + 5 * 60000;
      chrome.alarms.create("restore-" + msg.site, { when: passes[msg.site] + 1000 });
    }
    await chrome.storage.local.set({ stats, passes });
    await apply();
  }
  return stats;
}

// طابور: رسالتين في نفس اللحظة ما يمسحوش بعض
let queue = Promise.resolve();
const serial = job => (queue = queue.then(job, job));
const refresh = () => serial(async () => { await apply(); await guardAll(); });

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  serial(() => handle(msg)).then(reply, e => { console.error(e); reply(null); });
  return true;
});
chrome.alarms.onAlarm.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
chrome.runtime.onInstalled.addListener(refresh);
chrome.tabs.onUpdated.addListener((id, change) => { guard(id, change.url).catch(console.error); });
