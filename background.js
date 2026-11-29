const SCRIPT = {
  id: "disable-hdr",
  matches: ["*://*.youtube.com/*", "*://*.youtube-nocookie.com/*"],
  js: ["inject.js"],
  runAt: "document_start",
  world: "MAIN",
  allFrames: true,
};

const YOUTUBE_URL = /^https?:\/\/([^/]+\.)?youtube(-nocookie)?\.com\//;

let queue = Promise.resolve();
function serialized(fn) {
  const run = queue.then(fn);
  queue = run.catch((error) => console.error(error));
  return run;
}

async function isEnabled() {
  const { enabled = true } = await browser.storage.local.get("enabled");
  return enabled;
}

async function apply(enabled) {
  const registered = await browser.scripting.getRegisteredContentScripts({ ids: [SCRIPT.id] });
  if (enabled && !registered.length) await browser.scripting.registerContentScripts([SCRIPT]);
  if (!enabled && registered.length) await browser.scripting.unregisterContentScripts({ ids: [SCRIPT.id] });

  await browser.action.setIcon({ path: enabled ? "icons/hdr-blocked.svg" : "icons/hdr-allowed.svg" });
  await browser.action.setTitle({
    title: enabled ? "HDR blocked on YouTube (click to allow)" : "HDR allowed on YouTube (click to block)",
  });
}

const sync = () => serialized(async () => apply(await isEnabled()));
browser.runtime.onInstalled.addListener(sync);
browser.runtime.onStartup.addListener(sync);

browser.action.onClicked.addListener((tab) =>
  serialized(async () => {
    const enabled = !(await isEnabled());
    await apply(enabled);
    await browser.storage.local.set({ enabled });
    if (YOUTUBE_URL.test(tab.url ?? "")) await browser.tabs.reload(tab.id);
  }),
);
