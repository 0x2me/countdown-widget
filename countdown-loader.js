// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-purple; icon-glyph: calendar-alt;

// Countdown loader: downloads the latest countdown-widget.js from GitHub and runs it.
// Paste this into Scriptable once (as "Countdown"). After that, a push to main updates the widget.
// Keeps a local copy so the widget still works offline.

const URL = "https://raw.githubusercontent.com/0x2me/countdown-widget/main/countdown-widget.js";
const fm = FileManager.local();
const cache = fm.joinPath(fm.documentsDirectory(), "countdown-widget-cache.js");

let code = null;
try {
  const req = new Request(URL);
  const body = await req.loadString();
  if (req.response.statusCode === 200) {
    code = body;
    fm.writeString(cache, code);
  }
} catch (e) {
  // offline: fall back to the cached copy
}
if (!code && fm.fileExists(cache)) code = fm.readString(cache);

if (code) {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  await new AsyncFunction(code)();
} else {
  const w = new ListWidget();
  w.addText("Countdown: no connection yet. Open Scriptable and run this script once.");
  Script.setWidget(w);
  Script.complete();
}
