/* C&A EVENT GENERATOR — My Collection v0.5.0
 * Browser-only collection storage and JSON backup/restore.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "ca-event-generator-favorites";
  const BACKUP_FORMAT = "maximum-lab-ca-event-generator";
  const BACKUP_VERSION = 1;
  const MAX_EVENTS = 100;
  const MAX_IMPORT_BYTES = 3 * 1024 * 1024;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function cleanObject(value, depth) {
    if (depth > 20) return null;
    if (Array.isArray(value)) return value.slice(0, 500).map((item) => cleanObject(item, depth + 1));
    if (!value || typeof value !== "object") {
      if (typeof value === "string") return value.slice(0, 10000);
      if (typeof value === "number" || typeof value === "boolean" || value === null) return value;
      return null;
    }
    const result = {};
    Object.keys(value).slice(0, 300).forEach((key) => {
      if (["__proto__", "prototype", "constructor"].includes(key)) return;
      result[key] = cleanObject(value[key], depth + 1);
    });
    return result;
  }

  function isValidEvent(event) {
    return Boolean(
      event && typeof event === "object" && !Array.isArray(event) &&
      typeof event.title === "string" && event.title.trim() &&
      typeof event.artistLabel === "string" && event.artistLabel.trim()
    );
  }

  function normalizeEvent(raw, index) {
    const event = cleanObject(raw, 0);
    if (!isValidEvent(event)) return null;
    event.id = typeof event.id === "string" && event.id.trim()
      ? event.id.slice(0, 160)
      : `imported-${Date.now()}-${index}`;
    event.title = event.title.trim().slice(0, 180);
    event.subtitle = String(event.subtitle || "").slice(0, 240);
    event.tagline = String(event.tagline || "").slice(0, 300);
    event.artistLabel = event.artistLabel.slice(0, 120);
    if (!event.profile || typeof event.profile !== "object" ||
        !event.profile.venue || typeof event.profile.venue !== "object" ||
        !event.profile.ticket || typeof event.profile.ticket !== "object" ||
        !event.profile.timePlan || typeof event.profile.timePlan !== "object" ||
        !Array.isArray(event.profile.performers) || !Array.isArray(event.profile.program) ||
        !Array.isArray(event.profile.tourStops) || typeof event.profile.ticket.note !== "string") {
      event.profile = null;
    } else {
      event.profile.performers = event.profile.performers.filter((item) => typeof item === "string" || typeof item === "number").map((item) => String(item).slice(0, 160));
      event.profile.program = event.profile.program.filter((item) => item && typeof item === "object" && !Array.isArray(item));
      event.profile.tourStops = event.profile.tourStops.filter((item) => item && typeof item === "object" && !Array.isArray(item));
    }
    if (!event.setlist || !Array.isArray(event.setlist.mainSet) || !Array.isArray(event.setlist.encore)) {
      event.setlist = null;
    } else {
      event.setlist.mainSet = event.setlist.mainSet.filter((song) => song && typeof song === "object" && !Array.isArray(song));
      event.setlist.encore = event.setlist.encore.filter((song) => song && typeof song === "object" && !Array.isArray(song));
    }
    const validArtists = ["ca", "chage", "aska", "multimax", "allstars"];
    if (!validArtists.includes(event.artistKey)) event.artistKey = "ca";
    event._savedAt = typeof event._savedAt === "string" ? event._savedAt : new Date().toISOString();
    return event;
  }

  function getAll() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.map((event, index) => normalizeEvent(event, index)).filter(Boolean).slice(0, MAX_EVENTS);
    } catch (error) {
      return [];
    }
  }

  function writeAll(events) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)));
    window.dispatchEvent(new CustomEvent("ca-collection-updated"));
  }

  function find(id) {
    return getAll().find((event) => event.id === id) || null;
  }

  function save(event) {
    if (!isValidEvent(event) || !event.id) throw new Error("保存するイベントの情報が不足しています。");
    const events = getAll();
    const saved = normalizeEvent(event, 0);
    saved._savedAt = new Date().toISOString();
    const index = events.findIndex((item) => item.id === saved.id);
    if (index >= 0) events.splice(index, 1);
    events.unshift(saved);
    writeAll(events);
    return saved;
  }

  function remove(id) {
    const events = getAll();
    const next = events.filter((event) => event.id !== id);
    writeAll(next);
    return events.length - next.length;
  }

  function clear() {
    writeAll([]);
  }

  function makeBackup(events) {
    return {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      count: events.length,
      events: clone(events)
    };
  }

  function importText(text, mode) {
    if (typeof text !== "string") throw new Error("読み込むJSONファイルがありません。");
    if (new Blob([text]).size > MAX_IMPORT_BYTES) throw new Error("ファイルサイズが大きすぎます。3 MB以下のJSONを使用してください。");

    let payload;
    try { payload = JSON.parse(text); }
    catch (error) { throw new Error("JSONを解析できません。ファイルの内容を確認してください。"); }

    let incoming;
    if (Array.isArray(payload)) incoming = payload;
    else if (payload && typeof payload === "object" && Array.isArray(payload.events)) incoming = payload.events;
    else throw new Error("対応していないバックアップ形式です。events配列を含むJSONを選択してください。");

    if (incoming.length > 1000) throw new Error("一度に読み込めるイベントは1,000件までです。");
    const normalized = incoming.map((event, index) => normalizeEvent(event, index)).filter(Boolean);
    if (!normalized.length) throw new Error("読み込めるイベントが見つかりませんでした。");
    const uniqueIncoming = Array.from(new Map(normalized.map((event) => [event.id, event])).values());

    let result;
    if (mode === "replace") {
      result = uniqueIncoming.slice(0, MAX_EVENTS);
    } else {
      const existing = getAll();
      const map = new Map(existing.map((event) => [event.id, event]));
      uniqueIncoming.forEach((event) => map.set(event.id, event));
      result = Array.from(map.values()).sort((a, b) => String(b._savedAt || "").localeCompare(String(a._savedAt || ""))).slice(0, MAX_EVENTS);
    }

    writeAll(result);
    return {
      imported: normalized.length,
      skipped: incoming.length - normalized.length,
      total: result.length,
      mode: mode === "replace" ? "replace" : "merge"
    };
  }

  window.CAEventCollection = {
    storageKey: STORAGE_KEY,
    maxEvents: MAX_EVENTS,
    maxImportBytes: MAX_IMPORT_BYTES,
    getAll,
    find,
    save,
    remove,
    clear,
    makeBackup,
    importText
  };
})();
