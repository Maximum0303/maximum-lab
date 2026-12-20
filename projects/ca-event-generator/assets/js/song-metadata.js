/* C&A EVENT GENERATOR — editable song metadata v0.6.1 */
(function () {
  "use strict";

  const STORAGE_KEY = "ca-event-generator-song-metadata-v1";
  const UNDO_KEY = "ca-event-generator-song-metadata-undo-v1";
  const GENRES = {
    pop: "ポップス",
    poprock: "ポップロック",
    rock: "ロック",
    ballad: "バラード",
    folk: "フォーク／ニューミュージック",
    funk_soul: "ファンク／ソウル",
    blues: "ブルース",
    jazz: "ジャズ／スウィング",
    dance: "ダンス／シンセポップ",
    latin: "ラテン／ワールド",
    other: "その他・実験的",
    unknown: "未確認"
  };
  const ARRANGEMENTS = {
    unknown: "未確認",
    acoustic: "アコースティック",
    band: "バンドサウンド",
    orchestral: "オーケストラ／シンフォニック",
    electronic: "電子音・シンセ主体",
    funk: "ファンク系アレンジ"
  };
  const ENERGY = {
    high: "アップテンポ",
    mid: "ミドルテンポ",
    ballad: "スロー／落ち着いた曲",
    unknown: "未確認"
  };

  function readOverrides() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  let overrides = readOverrides();

  function decorate(song) {
    if (!song) return song;
    const patch = overrides[song.id] || {};
    const merged = { ...song, ...patch };
    merged.genreLabel = GENRES[merged.genre] || GENRES.unknown;
    merged.energyLabel = ENERGY[merged.energy] || "未設定";
    merged.arrangementLabel = ARRANGEMENTS[merged.arrangement] || ARRANGEMENTS.unknown;
    merged.genreStatus = patch.genre ? "user" : (merged.genreStatus || (merged.genre === "unknown" ? "unverified" : "provisional"));
    merged.genreConfidence = patch.genre ? "high" : (merged.genreConfidence || "low");
    return merged;
  }

  function getAll(songs) {
    return (Array.isArray(songs) ? songs : []).map(decorate);
  }

  function get(song) {
    if (!song) return song;
    const base = window.CA_EVENT_SONGS?.songs?.find((item) => item.id === song.id);
    return decorate(base ? { ...base, ...song } : song);
  }

  function update(songId, patch) {
    if (typeof songId !== "string" || !songId) throw new Error("曲IDがありません。");
    const safe = {};
    if (patch.genre && Object.prototype.hasOwnProperty.call(GENRES, patch.genre)) safe.genre = patch.genre;
    if (patch.energy && Object.prototype.hasOwnProperty.call(ENERGY, patch.energy)) safe.energy = patch.energy;
    if (patch.arrangement && Object.prototype.hasOwnProperty.call(ARRANGEMENTS, patch.arrangement)) safe.arrangement = patch.arrangement;
    overrides[songId] = { ...(overrides[songId] || {}), ...safe };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent("ca-song-metadata-updated", { detail: { songId } }));
    return overrides[songId];
  }

  function resetOne(songId) {
    delete overrides[songId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent("ca-song-metadata-updated", { detail: { songId } }));
  }

  function resetAll() {
    // Preserve the current custom tags before resetting to the fully classified baseline.
    localStorage.setItem(UNDO_KEY, JSON.stringify({ savedAt: new Date().toISOString(), overrides }));
    overrides = {};
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("ca-song-metadata-updated", { detail: { reset: true } }));
  }

  function undoReset() {
    try {
      const snapshot = JSON.parse(localStorage.getItem(UNDO_KEY) || "null");
      if (!snapshot || !snapshot.overrides || typeof snapshot.overrides !== "object") return 0;
      overrides = snapshot.overrides;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
      localStorage.removeItem(UNDO_KEY);
      window.dispatchEvent(new CustomEvent("ca-song-metadata-updated", { detail: { undo: true } }));
      return Object.keys(overrides).length;
    } catch (_) {
      return 0;
    }
  }

  function exportData() {
    const all = window.CA_EVENT_SONGS?.songs || [];
    const snapshot = {};
    all.forEach((song) => {
      const merged = decorate(song);
      snapshot[song.id] = {
        genre: merged.genre,
        energy: merged.energy,
        arrangement: merged.arrangement
      };
    });
    return {
      format: "ca-event-generator-song-metadata",
      version: 2,
      exportedAt: new Date().toISOString(),
      scope: "full-library-snapshot",
      overrides: snapshot
    };
  }

  function importText(text, mode = "merge") {
    const parsed = JSON.parse(text);
    if (!parsed || parsed.format !== "ca-event-generator-song-metadata" || !parsed.overrides || typeof parsed.overrides !== "object") {
      throw new Error("楽曲分類バックアップの形式が正しくありません。");
    }
    const incoming = {};
    Object.entries(parsed.overrides).forEach(([id, patch]) => {
      if (!patch || typeof patch !== "object") return;
      const safe = {};
      if (GENRES[patch.genre]) safe.genre = patch.genre;
      if (ENERGY[patch.energy]) safe.energy = patch.energy;
      if (ARRANGEMENTS[patch.arrangement]) safe.arrangement = patch.arrangement;
      if (Object.keys(safe).length) incoming[id] = safe;
    });
    overrides = mode === "replace" ? incoming : { ...overrides, ...incoming };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent("ca-song-metadata-updated", { detail: { imported: true } }));
    return Object.keys(incoming).length;
  }

  window.CASongMetadata = {
    genres: GENRES,
    arrangements: ARRANGEMENTS,
    energy: ENERGY,
    get,
    getAll,
    update,
    resetOne,
    resetAll,
    exportData,
    importText,
    getOverrideCount: () => Object.keys(overrides).length,
    undoReset,
    canUndoReset: () => Boolean(localStorage.getItem(UNDO_KEY)),
    getStorageKey: () => STORAGE_KEY
  };
})();
