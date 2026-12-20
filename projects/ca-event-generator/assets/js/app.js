(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const form = $("event-form");
  const history = [];
  let currentEvent = null;

  const levelDescriptions = {
    1: "1 — 超リアル", 2: "2 — かなり現実的", 3: "3 — ちょっと夢がある", 4: "4 — かなり大胆", 5: "5 — 夢の限界突破"
  };

  function getOptions() {
    const data = new FormData(form);
    return {
      artist: data.get("artist"),
      eventType: data.get("eventType"),
      style: data.get("style"),
      language: data.get("language"),
      scale: data.get("scale"),
      theme: data.get("theme"),
      customKeyword: data.get("customKeyword"),
      imagination: data.get("imagination")
    };
  }

  function setStatus(text) {
    $("result-status").textContent = text;
  }

  function generate() {
    const options = getOptions();
    const previous = history.slice(-15).map((event) => event.title);
    currentEvent = window.CAEventGenerator.create(options, previous);
    currentEvent.profile = window.CAEventProfile.create(currentEvent);
    currentEvent.setlist = window.CASetlistGenerator.create(currentEvent, getSetlistOptions());
    history.push(currentEvent);
    render(currentEvent);
  }

  function render(event) {
    $("result-empty").hidden = true;
    $("result-content").hidden = false;
    setStatus("EVENT + PROFILE GENERATED ✓");
    $("result-artist-label").textContent = event.artistLabel;
    $("result-type-label").textContent = event.eventTypeLabel;
    $("result-title").textContent = event.title;
    $("result-subtitle").textContent = event.subtitle;
    $("result-scale-label").textContent = `${event.scaleLabel} / ${event.scaleJa}`;
    $("result-style-chip").textContent = event.styleLabel;
    $("result-theme-chip").textContent = event.themeLabel;
    $("result-level-chip").textContent = `IMAGINATION ${event.imagination}/5`;
    $("result-tagline").textContent = event.tagline;

    const artwork = $("result-artwork");
    artwork.dataset.artist = event.artistKey;
    artwork.dataset.style = event.style;

    renderProfile(event);
    renderSetlist(event);
    renderPoster(event);
    const favoriteButton = $("favorite-button");
    favoriteButton.classList.remove("is-saved");
    favoriteButton.innerHTML = 'SAVE TO FAVORITES <span>♡</span>';
    $("saved-feedback").textContent = "";
  }

  function addTextElement(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function renderProfile(event) {
    const profile = event.profile || window.CAEventProfile.create(event);
    event.profile = profile;

    $("profile-date").textContent = profile.date;
    $("profile-format").textContent = profile.eventFormat;
    $("profile-venue").textContent = profile.venue.name;
    $("profile-location").textContent = `${profile.venue.prefecture} ${profile.venue.city}`;
    $("profile-time").textContent = `${profile.timePlan.doors} 開場 / ${profile.timePlan.start} 開演`;
    $("profile-duration").textContent = `終演 ${profile.timePlan.end}頃・${profile.duration}`;
    $("profile-concept").textContent = profile.concept;

    const performers = $("profile-performers");
    performers.replaceChildren();
    profile.performers.forEach((performer) => addTextElement(performers, "li", "", performer));

    $("ticket-standard-label").textContent = profile.ticket.festival ? "1日券（想定）" : profile.ticket.note.includes("オールスタンディング") ? "一般・スタンディング" : "一般・指定席";
    $("ticket-standard").textContent = window.CAEventProfile.formatYen(profile.ticket.standard);
    $("ticket-premium-label").textContent = profile.ticket.festival ? "前方エリア券（想定）" : "プレミアム席（想定）";
    $("ticket-premium").textContent = window.CAEventProfile.formatYen(profile.ticket.premium);
    $("ticket-note").textContent = `${profile.ticket.note}。金額は企画上の仮設定です。`;

    const program = $("profile-program");
    program.replaceChildren();
    profile.program.forEach((item) => {
      const row = document.createElement("div");
      row.className = "schedule-row";
      addTextElement(row, "time", "schedule-time", item.time);
      const copy = document.createElement("div");
      copy.className = "schedule-copy";
      addTextElement(copy, "strong", "", item.label);
      addTextElement(copy, "span", "", item.description);
      row.appendChild(copy);
      program.appendChild(row);
    });

    const tourCard = $("tour-card");
    const tourStops = $("profile-tour-stops");
    tourStops.replaceChildren();
    if (profile.tourStops.length) {
      tourCard.hidden = false;
      profile.tourStops.forEach((stop, index) => {
        const row = document.createElement("div");
        row.className = "tour-row";
        addTextElement(row, "span", "tour-number", String(index + 1).padStart(2, "0"));
        const copy = document.createElement("div");
        copy.className = "tour-copy";
        addTextElement(copy, "strong", "", stop.date);
        addTextElement(copy, "span", "", `${stop.prefecture} ${stop.city} / ${stop.name}`);
        row.appendChild(copy);
        tourStops.appendChild(row);
      });
    } else {
      tourCard.hidden = true;
    }

    $("profile-disclaimer").textContent = profile.planningNote;
  }

  function getSetlistOptions() {
    return {
      trackCount: Number($("setlist-count").value),
      style: $("setlist-style").value,
      encoreCount: Number($("encore-count").value)
    };
  }

  function renderTrackList(containerId, songs, startNumber) {
    const container = $(containerId);
    container.replaceChildren();
    songs.forEach((song, index) => {
      const row = document.createElement("div");
      row.className = "setlist-track";

      addTextElement(row, "span", "setlist-track-number", String(startNumber + index).padStart(2, "0"));
      const copy = document.createElement("div");
      copy.className = "setlist-track-copy";
      addTextElement(copy, "strong", "setlist-song-title", song.title);
      addTextElement(copy, "span", "setlist-song-meta", `${song.artistLabel} · ${song.year} · ${song.release}`);
      row.appendChild(copy);
      addTextElement(row, "span", `energy-pill energy-${song.energy}`, ({ high: "UPTEMPO", mid: "MID", ballad: "BALLAD" })[song.energy] || "MUSIC");
      container.appendChild(row);
    });
  }

  function renderSetlist(event) {
    const setlist = event.setlist || window.CASetlistGenerator.create(event, getSetlistOptions());
    event.setlist = setlist;

    const library = window.CA_EVENT_SONGS;
    const counts = library.getCountByArtist();
    $("song-library-count").textContent = `${library.songs.length} TRACKS / ${Object.keys(counts).length} CATALOGUES`;
    $("setlist-summary").textContent = `全${setlist.trackCount}曲 / 本編${setlist.mainCount}曲 + アンコール${setlist.encoreCount}曲`;
    $("setlist-duration").textContent = `約${setlist.estimatedShowLabel}`;
    $("setlist-duration-note").textContent = `楽曲分 約${setlist.estimatedSongMinutes}分 + MC・転換 約${setlist.mcAndTransitionMinutes}分`;
    $("main-set-count").textContent = `${String(setlist.mainCount).padStart(2, "0")} TRACKS`;
    $("encore-set-count").textContent = `${String(setlist.encoreCount).padStart(2, "0")} TRACKS`;
    renderTrackList("setlist-main-list", setlist.mainSet, 1);
    renderTrackList("setlist-encore-list", setlist.encore, setlist.mainCount + 1);
    $("setlist-disclaimer").textContent = `${setlist.artistScope} / ${setlist.styleLabel}。${setlist.durationNote} 楽曲ライブラリは初期収録の抜粋で、全曲網羅ではありません。${setlist.disclaimer}`;
  }

  function regenerateSetlist() {
    if (!currentEvent) return;
    try {
      currentEvent.setlist = window.CASetlistGenerator.create(currentEvent, getSetlistOptions());
      renderSetlist(currentEvent);
      renderPoster(currentEvent);
      $("favorite-button").classList.remove("is-saved");
      $("favorite-button").innerHTML = 'SAVE TO FAVORITES <span>♡</span>';
      showFeedback("セットリストを再生成しました。イベント名と開催概要はそのままです。");
      setStatus("SETLIST RE-GENERATED ✓");
    } catch (error) {
      showFeedback(error.message || "セットリストを生成できませんでした。");
    }
  }

  function getPosterOptions() {
    return {
      style: $("poster-style").value,
      palette: $("poster-palette").value,
      ratio: $("poster-ratio").value,
      includeTagline: $("poster-include-tagline").checked,
      includeSetlist: $("poster-include-setlist").checked
    };
  }

  function renderPoster(event) {
    if (!event || !window.CAPosterStudio) return;
    const options = getPosterOptions();
    event.posterOptions = options;
    const svg = window.CAPosterStudio.render(event, options);
    $("poster-preview").innerHTML = svg;
    const dimensions = window.CAPosterStudio.getDimensions(options.ratio);
    $("poster-dimensions").textContent = dimensions.label;
    $("poster-preview-frame").dataset.ratio = options.ratio;
    const resolvedStyle = window.CAPosterStudio.getResolvedStyle(event, options.style);
    const actualStyle = options.style === "auto" ? `AUTO → ${resolvedStyle.toUpperCase()}` : window.CAPosterStudio.styleLabels[options.style];
    $("poster-style-caption").textContent = `${actualStyle} / FICTIONAL EVENT`;
  }

  function updatePosterPreview() {
    if (!currentEvent) return;
    try {
      renderPoster(currentEvent);
      $("favorite-button").classList.remove("is-saved");
      $("favorite-button").innerHTML = 'SAVE TO FAVORITES <span>♡</span>';
      showFeedback("ポスターデザインを更新しました。");
    } catch (error) {
      showFeedback(error.message || "ポスターを更新できませんでした。");
    }
  }

  function randomizePoster() {
    if (!currentEvent) return;
    const styles = ["premium", "rock", "symphonic", "retro", "minimal"];
    const palettes = ["auto", "blue", "gold", "red", "violet", "teal"];
    $("poster-style").value = styles[Math.floor(Math.random() * styles.length)];
    $("poster-palette").value = palettes[Math.floor(Math.random() * palettes.length)];
    updatePosterPreview();
  }

  function getPosterSvg() {
    if (!currentEvent) throw new Error("先にイベントを生成してください。");
    const options = getPosterOptions();
    currentEvent.posterOptions = options;
    return window.CAPosterStudio.render(currentEvent, options);
  }

  function downloadPosterSvg() {
    try {
      const svg = getPosterSvg();
      window.CAPosterStudio.downloadSvg(svg, `CA-Poster-${safeFilename(currentEvent.title)}.svg`);
      showFeedback("ポスターをSVG形式で保存しました。");
    } catch (error) {
      showFeedback(error.message || "SVGを保存できませんでした。");
    }
  }

  async function downloadPosterPng() {
    try {
      const svg = getPosterSvg();
      const dimensions = window.CAPosterStudio.getDimensions(getPosterOptions().ratio);
      await window.CAPosterStudio.downloadPng(svg, `CA-Poster-${safeFilename(currentEvent.title)}.png`, dimensions.width, dimensions.height);
      showFeedback("ポスターをPNG形式で保存しました。");
    } catch (error) {
      showFeedback(error.message || "PNGを書き出せませんでした。SVG形式もお試しください。");
    }
  }

  function downloadEventLogo() {
    try {
      if (!currentEvent) throw new Error("先にイベントを生成してください。");
      const svg = window.CAPosterStudio.renderLogo(currentEvent, getPosterOptions());
      window.CAPosterStudio.downloadSvg(svg, `CA-Event-Logo-${safeFilename(currentEvent.title)}.svg`);
      showFeedback("イベントロゴをSVG形式で保存しました。");
    } catch (error) {
      showFeedback(error.message || "ロゴを保存できませんでした。");
    }
  }

  function copyPosterPrompt() {
    if (!currentEvent) {
      showFeedback("先にイベントを生成してください。");
      return;
    }
    copyText(window.CAPosterStudio.buildPrompt(currentEvent, getPosterOptions()), "画像生成AI向けのポスタープロンプトをコピーしました。");
  }

  function safeFilename(value) {
    return String(value || "event").normalize("NFKC").replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "event";
  }

  function buildSetlistText(event) {
    if (!event || !event.setlist) return "";
    const setlist = event.setlist;
    const lines = [
      `${event.title} — SETLIST`,
      `${event.artistLabel} / ${setlist.styleLabel}`,
      "",
      "【MAIN SET】",
      ...setlist.mainSet.map((song, index) => `${String(index + 1).padStart(2, "0")}. ${song.title} — ${song.artistLabel}（${song.year} / ${song.release}）`),
      "",
      "【ENCORE】",
      ...setlist.encore.map((song, index) => `${String(setlist.mainCount + index + 1).padStart(2, "0")}. ${song.title} — ${song.artistLabel}（${song.year} / ${song.release}）`),
      "",
      `全${setlist.trackCount}曲 / 推定公演時間 約${setlist.estimatedShowLabel}`,
      setlist.durationNote,
      setlist.disclaimer,
      "MAXIMUM LAB / C&A EVENT GENERATOR"
    ];
    return lines.join("\n");
  }

  function copySetlist() {
    if (!currentEvent || !currentEvent.setlist) return;
    copyText(buildSetlistText(currentEvent), "セットリストをコピーしました。");
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showFeedback(successMessage))
        .catch(() => fallbackCopy(text, successMessage));
    } else fallbackCopy(text, successMessage);
  }

  function fallbackCopy(text, successMessage) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showFeedback(successMessage);
    } catch (error) {
      showFeedback("コピーできませんでした。内容を選択してコピーしてください。");
    }
    area.remove();
  }

  function copyTitle() {
    if (!currentEvent) return;
    const text = `${currentEvent.title}\n${currentEvent.subtitle}\n${currentEvent.artistLabel} / ${currentEvent.eventTypeLabel}\n※架空のイベント企画です。`;
    copyText(text, "イベント名と副題をコピーしました。");
  }

  function buildProfileText(event) {
    const profile = event.profile;
    const lines = [
      event.title,
      event.subtitle,
      `${event.artistLabel} / ${event.eventTypeLabel}`,
      "",
      "【EVENT INFORMATION】",
      `開催日：${profile.date}`,
      `会場：${profile.venue.name}`,
      `所在地：${profile.venue.prefecture} ${profile.venue.city}`,
      `開場：${profile.timePlan.doors} / 開演：${profile.timePlan.start} / 終演予定：${profile.timePlan.end}`,
      `公演形式：${profile.eventFormat}`,
      "",
      "【CONCEPT】",
      profile.concept,
      "",
      "【ARTISTS / PERFORMERS】",
      ...profile.performers.map((name) => `・${name}`),
      "",
      "【TICKET PLAN】",
      `一般：${window.CAEventProfile.formatYen(profile.ticket.standard)}`,
      `プレミアム：${window.CAEventProfile.formatYen(profile.ticket.premium)}`,
      `備考：${profile.ticket.note}`,
      "",
      "【SHOW SCHEDULE】",
      ...profile.program.map((item) => `${item.time} ${item.label} — ${item.description}`)
    ];
    if (profile.tourStops.length) {
      lines.push("", "【TOUR SCHEDULE】", ...profile.tourStops.map((stop, index) => `${index + 1}. ${stop.date} ${stop.prefecture} ${stop.city} / ${stop.name}`));
    }
    if (event.setlist) {
      lines.push("", "【MAIN SET】", ...event.setlist.mainSet.map((song, index) => `${String(index + 1).padStart(2, "0")}. ${song.title} — ${song.artistLabel}`));
      lines.push("", "【ENCORE】", ...event.setlist.encore.map((song, index) => `${String(event.setlist.mainCount + index + 1).padStart(2, "0")}. ${song.title} — ${song.artistLabel}`));
      lines.push(`推定公演時間：約${event.setlist.estimatedShowLabel}（概算）`);
    }
    lines.push("", "※開催日・会場・出演者・料金・進行・セットリストはすべて架空の設定です。実際の開催・出演・販売情報ではありません。", "MAXIMUM LAB / C&A EVENT GENERATOR");
    return lines.join("\n");
  }

  function copyProfile() {
    if (!currentEvent || !currentEvent.profile) return;
    copyText(buildProfileText(currentEvent), "イベントプロフィール一式をコピーしました。");
  }

  function getFavorites() {
    try { return JSON.parse(localStorage.getItem("ca-event-generator-favorites") || "[]"); }
    catch (error) { return []; }
  }

  function saveFavorite() {
    if (!currentEvent) return;
    const favorites = getFavorites();
    const existingIndex = favorites.findIndex((item) => item.id === currentEvent.id);
    try {
      if (existingIndex >= 0) {
        favorites[existingIndex] = currentEvent;
      } else {
        favorites.unshift(currentEvent);
      }
      localStorage.setItem("ca-event-generator-favorites", JSON.stringify(favorites.slice(0, 100)));
      $("favorite-button").classList.add("is-saved");
      $("favorite-button").innerHTML = 'SAVED TO FAVORITES <span>♥</span>';
      showFeedback(existingIndex >= 0 ? "保存済みイベントのプロフィールを更新しました。" : "イベント名と開催プロフィールをお気に入りに保存しました。このブラウザに保存されています。");
    } catch (error) {
      showFeedback("保存できませんでした。ブラウザのストレージ設定をご確認ください。");
    }
  }

  function regenerateProfile() {
    if (!currentEvent) return;
    currentEvent.profile = window.CAEventProfile.create(currentEvent);
    renderProfile(currentEvent);
    renderPoster(currentEvent);
    $("favorite-button").classList.remove("is-saved");
    $("favorite-button").innerHTML = 'SAVE TO FAVORITES <span>♡</span>';
    showFeedback("イベント名はそのままに、開催プロフィールを再生成しました。");
    setStatus("PROFILE RE-GENERATED ✓");
  }

  function showFeedback(message) {
    $("saved-feedback").textContent = message;
  }

  function updateLevel() {
    const value = Number($("imagination").value);
    $("imagination-value").textContent = levelDescriptions[value];
    $("imagination").dataset.level = String(value);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    generate();
    if (window.matchMedia("(max-width: 820px)").matches) {
      $("result-content").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      updateLevel();
      $("result-empty").hidden = false;
      $("result-content").hidden = true;
      setStatus("AWAITING GENERATION");
      currentEvent = null;
    }, 0);
  });

  $("imagination").addEventListener("input", updateLevel);
  $("reroll-button").addEventListener("click", generate);
  $("copy-button").addEventListener("click", copyTitle);
  $("copy-profile-button").addEventListener("click", copyProfile);
  $("reroll-profile-button").addEventListener("click", regenerateProfile);
  $("favorite-button").addEventListener("click", saveFavorite);
  $("reroll-setlist-button").addEventListener("click", regenerateSetlist);
  $("copy-setlist-button").addEventListener("click", copySetlist);
  ["poster-style", "poster-palette", "poster-ratio", "poster-include-tagline", "poster-include-setlist"].forEach((id) => {
    $(id).addEventListener("change", updatePosterPreview);
  });
  $("poster-randomize-button").addEventListener("click", randomizePoster);
  $("download-poster-svg").addEventListener("click", downloadPosterSvg);
  $("download-poster-png").addEventListener("click", downloadPosterPng);
  $("download-event-logo").addEventListener("click", downloadEventLogo);
  $("copy-poster-prompt").addEventListener("click", copyPosterPrompt);
  updateLevel();
})();
