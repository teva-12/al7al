const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const code = require("node:fs").readFileSync(__dirname + "/../extension/background.js", "utf8");

function load(store = {}) {
  let rules = [], onMessage;
  const event = { addListener() {} };
  const chrome = {
    storage: { local: {
      get: async () => structuredClone(store),
      set: async o => Object.assign(store, structuredClone(o)),
      remove: async k => delete store[k]
    } },
    declarativeNetRequest: { getDynamicRules: async () => rules, updateDynamicRules: async o => { rules = o.addRules; } },
    runtime: { onMessage: { addListener: f => (onMessage = f) }, onStartup: event, onInstalled: event, getURL: p => p },
    alarms: { create() {}, onAlarm: event },
    tabs: { query: async () => [], update: async () => {}, onUpdated: event }
  };
  vm.runInNewContext(code, { chrome, console, URL, structuredClone });
  const send = m => new Promise(r => onMessage(m, {}, r));
  return { send, store, sites: () => Array.from(rules, r => r.condition.requestDomains[0]).sort() };
}
const lock = (sites, hours) => ({ al7al: "lock", sites, hours });

test("each site keeps its own duration", async () => {
  const x = load();
  await x.send(lock(["youtube.com"], 720));
  await x.send(lock(["facebook.com"], 1));
  assert.ok(x.store.locks["youtube.com"].until > x.store.locks["facebook.com"].until);
});
test("a running lock cannot be shortened or opened", async () => {
  const x = load();
  await x.send(lock(["youtube.com"], 24));
  const until = x.store.locks["youtube.com"].until;
  await x.send(lock(["youtube.com"], 1));
  await x.send({ al7al: "count", key: "opened", site: "youtube.com" });
  assert.strictEqual(x.store.locks["youtube.com"].until, until);
  assert.deepStrictEqual(x.sites(), ["youtube.com"]);
});
test("simultaneous events are all counted", async () => {
  const x = load();
  await Promise.all([1, 2, 3].map(() => x.send({ al7al: "count", key: "wins" })));
  assert.strictEqual(x.store.stats.wins, 3);
});
test("invalid sites are ignored and old locks survive the upgrade", async () => {
  const x = load({ lock: { sites: ["tiktok.com"], until: Date.now() + 3600000 } });
  await x.send(lock(["not a site", "https://www.x.com/home"], 1));
  assert.deepStrictEqual(x.sites(), ["tiktok.com", "x.com"]);
});
