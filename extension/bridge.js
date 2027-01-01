addEventListener("message", async e => {
  if (e.source !== window || location.port !== "5000") return;
  const d = e.data;
  if (d?.al7al === "plan") chrome.runtime.sendMessage(d);
  if (d?.al7al === "stats") window.postMessage({ al7al: "result", stats: await chrome.runtime.sendMessage(d) }, location.origin);
});
