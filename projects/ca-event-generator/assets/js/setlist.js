/* C&A EVENT GENERATOR — setlist engine v0.7.0 */
(function () {
  "use strict";

  const library = window.CA_EVENT_SONGS;
  const ARTISTS = ["ca", "chage", "aska", "multimax"];

  function selectionKey(song) {
    return song.compositionKey || song.id;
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
      ballads: { signature: 1.0, fan: 1.0, deep: 1.0, high: 1.0, mid: 1.0, ballad: 1.0 },
      upbeat: { signature: 1.0, fan: 1.0, deep: 1.0, high: 3.0, mid: 0.45, ballad: 0.35 },
      midtempo: { signature: 1.0, fan: 1.0, deep: 1.0, high: 0.25, mid: 3.0, ballad: 0.65 }
    };
    const multipliers = styleMultipliers[style] || styleMultipliers.balanced;
    const genreFactor = style === "ballads" ? (song.genre === "ballad" ? 3.0 : 0.1) : 1;
    return base * (multipliers[tier] || 1) * (multipliers[energy] || 1) * genreFactor * roleBoost;
  }

  function weightedPick(items, style, excludedKeys = new Set()) {
    const candidates = items.filter((song) => !excludedKeys.has(selectionKey(song)));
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

  function draw(items, count, style, excludedKeys = new Set()) {
    const picked = [];
    const used = new Set(excludedKeys);
    for (let i = 0; i < count; i += 1) {
      const song = weightedPick(items, style, used);
      if (!song) break;
      picked.push(song);
      used.add(selectionKey(song));
    }
    return picked;
  }

  // For ALL STARS, take turns across the artists that actually have matching songs.
  // This avoids under-filling when one artist has fewer tracks in a filtered genre.
  function drawForArtists(pool, total, style, excludedKeys = new Set()) {
    const keys = shuffle(ARTISTS.filter((key) => pool.some((song) => song.artist === key)));
    if (!keys.length || total <= 0) return [];
    const picked = [];
    const used = new Set(excludedKeys);
    let safety = 0;
    while (picked.length < total && safety < total * keys.length * 3) {
      let addedThisRound = false;
      for (const key of keys) {
        if (picked.length >= total) break;
        const group = pool.filter((song) => song.artist === key && !used.has(selectionKey(song)));
        const song = weightedPick(group, style, used);
        if (!song) continue;
        picked.push(song);
        used.add(selectionKey(song));
        addedThisRound = true;
      }
      if (!addedThisRound) break;
      safety += 1;
    }
    return shuffle(picked);
  }

  // Shape the main set like a live concert: explosive opening, sustained lift,
  // a focused ballad section, a second wind, a climax, then a memorable closer.
  // The encore remains a separate, freely shuffled section.
  function orderMainSet(selected, style) {
    if (selected.length <= 2) return shuffle(selected);

    const remaining = [...selected];
    const ordered = [];

    function take(preferred, count, fallback = remaining) {
      const availablePreferred = preferred.filter((song) => remaining.some((item) => selectionKey(item) === selectionKey(song)));
      const picked = draw(availablePreferred.length ? availablePreferred : fallback, count, style);
      picked.forEach((song) => {
        const index = remaining.findIndex((item) => selectionKey(item) === selectionKey(song));
        if (index >= 0) remaining.splice(index, 1);
        ordered.push(song);
      });
      // If a preferred category is too small, fill the section from the remaining pool.
      const missing = count - picked.length;
      if (missing > 0 && remaining.length) {
        const extra = draw(remaining, missing, style);
        extra.forEach((song) => {
          const index = remaining.findIndex((item) => selectionKey(item) === selectionKey(song));
          if (index >= 0) remaining.splice(index, 1);
          ordered.push(song);
        });
      }
    }

    const total = selected.length;
    const availableBallads = selected.filter((song) => song.energy === "ballad" || song.genre === "ballad").length;
    const balladCount = Math.min(availableBallads, Math.max(1, Math.round(total * 0.22)), Math.max(1, total - 4));
    const nonBalladMiddle = total - balladCount - 2; // opener + main-set closer
    const earlyCount = Math.max(1, Math.round(nonBalladMiddle * 0.38));
    const rebuildCount = Math.max(1, Math.round(nonBalladMiddle * 0.30));
    const climaxCount = Math.max(1, nonBalladMiddle - earlyCount - rebuildCount);

    const high = remaining.filter((song) => song.energy === "high");
    const mid = remaining.filter((song) => song.energy === "mid");
    const ballads = remaining.filter((song) => song.energy === "ballad" || song.genre === "ballad");

    // 1. Opening: choose a designated opener first, otherwise a high-energy song.
    const openerPool = remaining.filter((song) => song.roles.includes("opener") || song.energy === "high");
    take(openerPool, 1);

    // 2. Keep the early momentum with upbeat and mid-tempo songs.
    take(remaining.filter((song) => song.energy === "high" || song.energy === "mid"), earlyCount);

    // 3. A deliberate ballad corner, kept together rather than scattered.
    take(remaining.filter((song) => song.energy === "ballad" || song.genre === "ballad"), balladCount);

    // 4. Bring the room back up, then build toward the peak.
    take(remaining.filter((song) => song.energy === "mid" || song.energy === "high"), rebuildCount);
    take(remaining.filter((song) => song.energy === "high"), climaxCount);

    // 5. Main-set finale: prefer a designated finale, then a signature song.
    const finalePool = remaining.filter((song) => song.roles.includes("finale"));
    const signaturePool = remaining.filter((song) => song.tier === "signature");
    take(finalePool.length ? finalePool : signaturePool.length ? signaturePool : remaining, 1);

    // Safety fill for small or unusually filtered pools; never lose a selected track.
    if (remaining.length) ordered.push(...shuffle(remaining));
    return ordered.slice(0, total);
  }

  function ensureBalladCorner(selection, pool, style) {
    if (["upbeat", "midtempo", "ballads"].includes(style) || selection.length < 7) return selection;

    const target = Math.min(3, Math.max(1, Math.round(selection.length * 0.22)));
    const isBallad = (song) => song.energy === "ballad" || song.genre === "ballad";
    const current = selection.filter(isBallad).length;
    if (current >= target) return selection;

    const used = new Set(selection.map(selectionKey));
    const candidates = pool.filter((song) => isBallad(song) && !used.has(selectionKey(song)));
    const additions = draw(candidates, target - current, style);
    if (!additions.length) return selection;

    const result = [...selection];
    additions.forEach((song) => {
      // Preserve designated opener/finale candidates where possible; replace a mid-tempo
      // track first so the overall energy profile remains balanced.
      let replaceIndex = -1;
      for (let i = result.length - 1; i >= 0; i -= 1) {
        const item = result[i];
        if (!isBallad(item) && !item.roles.includes("opener") && !item.roles.includes("finale") && item.energy === "mid") {
          replaceIndex = i;
          break;
        }
      }
      if (replaceIndex < 0) {
        replaceIndex = result.findIndex((item) => !isBallad(item) && !item.roles.includes("opener") && !item.roles.includes("finale"));
      }
      if (replaceIndex >= 0) {
        used.delete(selectionKey(result[replaceIndex]));
        result[replaceIndex] = song;
        used.add(selectionKey(song));
      }
    });
    return result;
  }

  function getPool(event) {
    const rawSongs = typeof library.getSongs === "function" ? library.getSongs() : library.songs;
    const songs = window.CASongMetadata ? window.CASongMetadata.getAll(rawSongs) : rawSongs;
    // Promo/sample/Karaoke items are not present in the clean source, and are guarded here too.
    const playable = songs.filter((song) => !song.isKaraoke && !song.isExcludedFromSetlist);
    if (event.artistKey === "allstars") return playable.filter((song) => ARTISTS.includes(song.artist));
    return playable.filter((song) => song.artist === event.artistKey);
  }

  function genreLabel(genre) {
    return (window.CASongMetadata && window.CASongMetadata.genres[genre]) || library.genreLabels?.[genre] || "未確認";
  }

  function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours ? `${hours}時間${rest}分` : `${rest}分`;
  }

  function create(event, options = {}) {
    if (!library || !Array.isArray(library.songs)) throw new Error("楽曲データを読み込めませんでした。");

    const count = Math.max(8, Math.min(24, Number(options.trackCount) || 18));
    const requestedEncoreCount = Number(options.encoreCount);
    const encoreCount = options.encoreCount === 0 || requestedEncoreCount === 0
      ? 0
      : Math.max(1, Math.min(count - 4, requestedEncoreCount || 3));
    const style = options.style || "balanced";
    const genre = options.genre || "all";
    const arrangement = options.arrangement || "all";
    const allSongsPool = getPool(event);
    let pool = allSongsPool;

    if (!options.includeInstrumentals) pool = pool.filter((song) => !song.isInstrumental);
    if (genre !== "all") pool = pool.filter((song) => song.genre === genre);
    if (arrangement !== "all") pool = pool.filter((song) => song.arrangement === arrangement);
    if (style === "ballads") pool = pool.filter((song) => song.genre === "ballad");
    if (style === "upbeat") pool = pool.filter((song) => song.energy === "high");
    if (style === "midtempo") pool = pool.filter((song) => song.energy === "mid");

    const availableCompositions = new Set(pool.map(selectionKey)).size;
    if (availableCompositions < count) {
      const conditions = [];
      if (genre !== "all") conditions.push(`ジャンル「${genreLabel(genre)}」`);
      if (arrangement !== "all") conditions.push(`編成「${(window.CASongMetadata?.arrangements || {})[arrangement] || arrangement}」`);
      if (["ballads", "upbeat", "midtempo"].includes(style)) conditions.push(({ ballads: "バラード中心", upbeat: "アップテンポ中心", midtempo: "ミドルテンポ中心" })[style]);
      const description = conditions.length ? conditions.join("・") : "選択条件";
      throw new Error(`${description}に一致する重複を除いた楽曲は${availableCompositions}曲です。${count}曲のセットリストを作るには、曲数を減らすか条件を緩めてください。別バージョンや同じ曲の重複で曲数を水増しすることはしません。`);
    }

    const mainCount = count - encoreCount;
    let mainSelection;
    let encoreSelection;

    if (encoreCount === 0) {
      mainSelection = event.artistKey === "allstars"
        ? drawForArtists(pool, count, style)
        : draw(pool, count, style);
      encoreSelection = [];
    } else if (event.artistKey === "allstars") {
      mainSelection = drawForArtists(pool, mainCount, style);
      const used = new Set(mainSelection.map(selectionKey));
      const encorePool = pool.filter((song) => song.roles.includes("encore") || song.tier === "signature");
      encoreSelection = drawForArtists(encorePool, encoreCount, style, used);
      if (encoreSelection.length < encoreCount) {
        const encoreKeys = new Set(encoreSelection.map(selectionKey));
        const allUnused = pool.filter((song) => !used.has(selectionKey(song)) && !encoreKeys.has(selectionKey(song)));
        encoreSelection = encoreSelection.concat(drawForArtists(allUnused, encoreCount - encoreSelection.length, style, new Set([...used, ...encoreKeys])));
      }
    } else {
      mainSelection = draw(pool, mainCount, style);
      const used = new Set(mainSelection.map(selectionKey));
      const encorePool = pool.filter((song) => song.roles.includes("encore") || song.tier === "signature");
      encoreSelection = draw(encorePool, encoreCount, style, used);
      if (encoreSelection.length < encoreCount) {
        encoreSelection = encoreSelection.concat(draw(pool, encoreCount - encoreSelection.length, style, new Set([...used, ...encoreSelection.map(selectionKey)])));
      }
    }

    if (mainSelection.length + encoreSelection.length < count) {
      throw new Error("条件に合う未選曲の曲が不足しました。曲数を減らすか条件を緩めてください。");
    }

    mainSelection = ensureBalladCorner(mainSelection, pool, style);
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
      styleLabel: ({ balanced: "バランス重視", hits: "ヒット曲中心", fan: "ファン人気曲中心", deep: "アルバム曲・隠れた名曲中心", ballads: "バラード中心", upbeat: "アップテンポ中心", midtempo: "ミドルテンポ中心" })[style] || "バランス重視",
      genre,
      genreLabel: genre === "all" ? "ジャンル指定なし" : genreLabel(genre),
      arrangement,
      arrangementLabel: arrangement === "all" ? "編成指定なし" : ((window.CASongMetadata?.arrangements || {})[arrangement] || arrangement),
      artistScope,
      trackCount: allSongs.length,
      mainCount: mainSet.length,
      encoreCount: encore.length,
      poolCount: availableCompositions,
      trackRecordCount: pool.length,
      includeInstrumentals: Boolean(options.includeInstrumentals),
      mainSet,
      encore,
      estimatedSongMinutes,
      mcAndTransitionMinutes,
      estimatedShowMinutes,
      estimatedShowLabel: formatDuration(estimatedShowMinutes),
      durationNote: "曲ごとの実測時間ではなく、曲データに設定した目安時間とMC・転換時間から算出した概算です。",
      disclaimer: "セットリストは遊びのために自動構成した架空の一例です。実際の公演内容・演奏実績・予定を示すものではありません。"
    };
  }

  window.CASetlistGenerator = { create };
})();
