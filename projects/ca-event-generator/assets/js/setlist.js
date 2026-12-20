/* C&A EVENT GENERATOR — setlist engine v0.3.0 */
(function () {
  "use strict";

  const library = window.CA_EVENT_SONGS;
  const ARTISTS = ["ca", "chage", "aska", "multimax"];

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function styleWeight(song, style) {
    const tier = song.tier;
    const energy = song.energy;
    const base = { signature: 1.65, fan: 1.35, deep: 1.0 }[tier] || 1;
    const roleBoost = song.roles.includes("opener") || song.roles.includes("finale") || song.roles.includes("encore") ? 1.12 : 1;

    const styleMultipliers = {
      balanced: { signature: 1.25, fan: 1.15, deep: 1.0, high: 1.0, mid: 1.0, ballad: 1.0 },
      hits: { signature: 2.7, fan: 1.25, deep: 0.55, high: 1.05, mid: 1.0, ballad: 1.0 },
      fan: { signature: 1.0, fan: 2.25, deep: 1.1, high: 1.0, mid: 1.0, ballad: 1.0 },
      deep: { signature: 0.55, fan: 1.0, deep: 2.6, high: 1.0, mid: 1.0, ballad: 1.0 },
      ballads: { signature: 1.0, fan: 1.0, deep: 1.0, high: 0.45, mid: 0.85, ballad: 2.8 },
      upbeat: { signature: 1.0, fan: 1.0, deep: 1.0, high: 2.7, mid: 1.1, ballad: 0.4 },
      acoustic: { signature: 1.05, fan: 1.15, deep: 1.25, high: 0.45, mid: 1.15, ballad: 2.05 }
    };
    const multipliers = styleMultipliers[style] || styleMultipliers.balanced;
    return base * (multipliers[tier] || 1) * (multipliers[energy] || 1) * roleBoost;
  }

  function weightedPick(items, style, excludedIds = new Set()) {
    const candidates = items.filter((song) => !excludedIds.has(song.id));
    if (!candidates.length) return null;
    const weights = candidates.map((song) => Math.max(0.05, styleWeight(song, style)));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let cursor = Math.random() * total;
    for (let index = 0; index < candidates.length; index += 1) {
      cursor -= weights[index];
      if (cursor <= 0) return candidates[index];
    }
    return candidates[candidates.length - 1];
  }

  function draw(items, count, style, excludedIds = new Set()) {
    const picked = [];
    const used = new Set(excludedIds);
    for (let i = 0; i < count; i += 1) {
      const song = weightedPick(items, style, used);
      if (!song) break;
      picked.push(song);
      used.add(song.id);
    }
    return picked;
  }

  function distributeCounts(total, keys) {
    const counts = Object.fromEntries(keys.map((key) => [key, Math.floor(total / keys.length)]));
    let remainder = total % keys.length;
    shuffle(keys).slice(0, remainder).forEach((key) => { counts[key] += 1; });
    return counts;
  }

  function drawForArtists(pool, total, style, excludedIds = new Set()) {
    const keys = ARTISTS.filter((key) => pool.some((song) => song.artist === key));
    if (!keys.length || total <= 0) return [];
    const quotas = distributeCounts(total, keys);
    const picked = [];
    const used = new Set(excludedIds);
    keys.forEach((key) => {
      const group = pool.filter((song) => song.artist === key);
      const selected = draw(group, quotas[key], style, used);
      selected.forEach((song) => {
        picked.push(song);
        used.add(song.id);
      });
    });
    return shuffle(picked);
  }

  function orderMainSet(selected, style) {
    if (selected.length <= 2) return shuffle(selected);
    const openerPool = selected.filter((song) => song.roles.includes("opener") || song.energy === "high");
    const opener = weightedPick(openerPool.length ? openerPool : selected, style) || selected[0];
    const afterOpener = selected.filter((song) => song.id !== opener.id);
    const closerPool = afterOpener.filter((song) => song.roles.includes("finale"));
    const signaturePool = afterOpener.filter((song) => song.tier === "signature");
    const closer = weightedPick(closerPool.length ? closerPool : signaturePool.length ? signaturePool : afterOpener, style) || afterOpener[afterOpener.length - 1];
    const middle = shuffle(afterOpener.filter((song) => song.id !== closer.id));
    return [opener, ...middle, closer];
  }

  function getPool(event) {
    if (event.artistKey === "allstars") return library.songs.filter((song) => ARTISTS.includes(song.artist));
    return library.songs.filter((song) => song.artist === event.artistKey);
  }

  function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours ? `${hours}時間${rest}分` : `${rest}分`;
  }

  function create(event, options = {}) {
    if (!library || !Array.isArray(library.songs)) throw new Error("楽曲データを読み込めませんでした。");

    const count = Math.max(8, Math.min(24, Number(options.trackCount) || 18));
    const encoreCount = Math.max(1, Math.min(count - 4, Number(options.encoreCount) || 3));
    const style = options.style || "balanced";
    const pool = getPool(event);
    if (pool.length < count) {
      throw new Error(`選択されたアーティストの楽曲データが不足しています（収録曲 ${pool.length} 曲）。`);
    }

    const mainCount = count - encoreCount;
    let mainSelection;
    let encoreSelection;

    if (event.artistKey === "allstars") {
      mainSelection = drawForArtists(pool, mainCount, style);
      const used = new Set(mainSelection.map((song) => song.id));
      encoreSelection = drawForArtists(pool.filter((song) => song.roles.includes("encore") || song.tier === "signature"), encoreCount, style, used);
      if (encoreSelection.length < encoreCount) {
        const extra = drawForArtists(pool, encoreCount - encoreSelection.length, style, new Set([...used, ...encoreSelection.map((song) => song.id)]));
        encoreSelection = encoreSelection.concat(extra);
      }
    } else {
      mainSelection = draw(pool, mainCount, style);
      const used = new Set(mainSelection.map((song) => song.id));
      const encorePool = pool.filter((song) => song.roles.includes("encore") || song.tier === "signature");
      encoreSelection = draw(encorePool, encoreCount, style, used);
      if (encoreSelection.length < encoreCount) {
        encoreSelection = encoreSelection.concat(draw(pool, encoreCount - encoreSelection.length, style, new Set([...used, ...encoreSelection.map((song) => song.id)])));
      }
    }

    const mainSet = orderMainSet(mainSelection, style);
    const encore = shuffle(encoreSelection);
    const allSongs = [...mainSet, ...encore];
    const estimatedSongMinutes = Math.round(allSongs.reduce((sum, song) => sum + song.estimatedMinutes, 0));
    const mcAndTransitionMinutes = 14 + Math.round(count * 0.35);
    const estimatedShowMinutes = estimatedSongMinutes + mcAndTransitionMinutes;
    const artistScope = event.artistKey === "allstars"
      ? "C&A / CHAGE / ASKA / MULTI MAX"
      : (library.artistLabels[event.artistKey] || event.artistLabel);

    return {
      generatedAt: new Date().toISOString(),
      style,
      styleLabel: ({ balanced: "バランス重視", hits: "ヒット曲中心", fan: "ファン人気曲中心", deep: "アルバム曲・隠れた名曲中心", ballads: "バラード中心", upbeat: "アップテンポ中心", acoustic: "アコースティック寄り" })[style] || "バランス重視",
      artistScope,
      trackCount: allSongs.length,
      mainCount: mainSet.length,
      encoreCount: encore.length,
      poolCount: pool.length,
      mainSet,
      encore,
      estimatedSongMinutes,
      mcAndTransitionMinutes,
      estimatedShowMinutes,
      estimatedShowLabel: formatDuration(estimatedShowMinutes),
      durationNote: "曲ごとの実測時間ではなく、曲調別の目安時間とMC・転換時間から算出した概算です。",
      disclaimer: "セットリストは遊びのために自動構成した架空の一例です。実際の公演内容・演奏実績・予定を示すものではありません。"
    };
  }

  window.CASetlistGenerator = { create };
})();
