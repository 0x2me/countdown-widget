// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-purple; icon-glyph: calendar-alt;

// Countdown widget: days until your big events.
// Shows: birthdays, public holidays, anything in a calendar called "Countdowns",
// and any event tagged with ⭐ or #cd in its title. Works on small, medium and large widgets.

// ---- settings ----
const LOOKAHEAD_DAYS = 365;
const BIRTHDAY_CAL = /birthday/i;   // calendar names that hold birthdays
const HOLIDAY_CAL = /holiday/i;     // e.g. "Holidays in Ireland"
const COUNTDOWN_CAL = /countdown/i; // your own "Countdowns" calendar
// Shared calendars: every event in these counts, no tag needed.
// Matches calendar names that contain "family". Add more names with |, e.g. /family|ours/i.
const SHARED_CAL = /family/i;
// Tags: put ⭐ or #cd anywhere in an event title. The tag is hidden on the widget.
const TAG = /\s*(⭐\uFE0F?|#cd\b)\s*/gi;
const hasTag = (t) => new RegExp(TAG.source, "i").test(t);

// ---- collect events ----
const DAY = 86400000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const today = startOfDay(new Date());
const end = new Date(today.getTime() + LOOKAHEAD_DAYS * DAY);

const calendars = await Calendar.forEvents();
const events = await CalendarEvent.between(today, end, calendars);

function emojiFor(e) {
  const cal = e.calendar.title;
  if (BIRTHDAY_CAL.test(cal) || /birthday/i.test(e.title)) return "🎂";
  if (HOLIDAY_CAL.test(cal)) return "🎉";
  if (COUNTDOWN_CAL.test(cal) || SHARED_CAL.test(cal) || hasTag(e.title)) {
    if (/flight|trip|holiday|✈️/i.test(e.title)) return "✈️";
    return "⭐";
  }
  return null;
}

const seen = new Set();
const items = [];
for (const e of events) {
  const emoji = emojiFor(e);
  if (!emoji) continue;
  const start = startOfDay(e.startDate);
  if (start < today) continue; // already started
  const title = e.title.replace(TAG, " ").trim();
  const key = title.toLowerCase() + start.getTime();
  if (seen.has(key)) continue; // same event in two calendars
  seen.add(key);
  const days = Math.round((start - today) / DAY);
  items.push({ emoji, title, days });
}
items.sort((a, b) => a.days - b.days);

// ---- draw widget ----
const family = config.widgetFamily || "large";
const max = { small: 3, medium: 4, large: 9 }[family] || 9;
const shown = items.slice(0, max);

const white = Color.white();
const soft = new Color("#c4b5fd");
const amber = new Color("#fbbf24");
const label = (d) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : `${d} days`);

const w = new ListWidget();
const bg = new LinearGradient();
bg.colors = [new Color("#1e1b4b"), new Color("#5b21b6")];
bg.locations = [0, 1];
w.backgroundGradient = bg;
w.setPadding(12, 14, 12, 14);
// redraw just after midnight so the numbers tick down
w.refreshAfterDate = new Date(today.getTime() + DAY + 60000);

if (!shown.length) {
  const t = w.addText("Nothing coming up.\nAdd ⭐ or #cd to an event title.");
  t.textColor = white;
  t.font = Font.mediumSystemFont(13);
} else if (family === "small") {
  const first = shown[0];
  const n = w.addText(first.days === 0 ? "🎉" : String(first.days));
  n.font = Font.heavySystemFont(40);
  n.textColor = first.days <= 7 ? amber : white;
  const u = w.addText(first.days === 0 ? "today" : first.days === 1 ? "day to" : "days to");
  u.font = Font.mediumSystemFont(11);
  u.textColor = soft;
  const t = w.addText(`${first.emoji} ${first.title}`);
  t.font = Font.boldSystemFont(13);
  t.textColor = white;
  t.lineLimit = 2;
  w.addSpacer();
  for (const it of shown.slice(1)) {
    const r = w.addText(`${it.emoji} ${it.days}d ${it.title}`);
    r.font = Font.systemFont(10);
    r.textColor = soft;
    r.lineLimit = 1;
  }
} else {
  const h = w.addText("Coming up");
  h.font = Font.boldSystemFont(12);
  h.textColor = soft;
  w.addSpacer(6);
  for (const it of shown) {
    const row = w.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    const t = row.addText(`${it.emoji}  ${it.title}`);
    t.font = Font.mediumSystemFont(13);
    t.textColor = white;
    t.lineLimit = 1;
    row.addSpacer();
    const d = row.addText(label(it.days));
    d.font = Font.boldSystemFont(13);
    d.textColor = it.days <= 7 ? amber : white;
    w.addSpacer(family === "large" ? 7 : 4);
  }
  w.addSpacer();
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentLarge(); // preview when you run it inside the app
}
Script.complete();
