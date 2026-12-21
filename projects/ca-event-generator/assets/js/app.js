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
      tourStopCount: Number(data.get("tourStopCount") || 8),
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
    currentEvent.generationOptions = { ...options };
    currentEvent.profile = window.CAEventProfile.create(currentEvent);
    currentEvent.setlistOptions = getSetlistOptions();
    try {
      currentEvent.setlist = window.CASetlistGenerator.create(currentEvent, currentEvent.setlistOptions);
      currentEvent.setlistError = "";
    } catch (error) {
      currentEvent.setlist = null;
      currentEvent.setlistError = error.message || "選択条件に合うセットリストを生成できませんでした。";
    }
    history.push(currentEvent);
    render(currentEvent);
    if (currentEvent.setlistError) showFeedback(currentEvent.setlistError);
  }

  function setFormValue(id, value) {
    const control = $(id);
    if (control && value !== undefined && value !== null) control.value = String(value);
  }

  function syncControlsFromEvent(event) {
    const options = event.generationOptions || {};
    setFormValue("artist", options.artist || event.artistKey || "all");
    setFormValue("event-type", options.eventType || event.eventType || "all");
    setFormValue("style", options.style || "mix");
    setFormValue("language", options.language || "mix");
    setFormValue("scale", options.scale || event.scale || "all");
    setFormValue("tour-stop-count", options.tourStopCount || event.tourStopCount || 8);
    setFormValue("theme", options.theme || "random");
    setFormValue("custom-keyword", options.customKeyword || event.customKeyword || "");
    setFormValue("imagination", options.imagination || event.imagination || 3);
    updateLevel();

    const setlistOptions = event.setlistOptions || {};
    const storedSetlistStyle = setlistOptions.style || event.setlist?.style || "balanced";
    setFormValue("setlist-count", setlistOptions.trackCount || event.setlist?.trackCount || 18);
    // Older versions used "acoustic" as an unreliable ballad/mid-tempo proxy.
    // It is not safe to convert that into a true arrangement or tempo claim,
    // so legacy values fall back to balanced selection.
    setFormValue("setlist-style", storedSetlistStyle === "acoustic" ? "balanced" : storedSetlistStyle);
    setFormValue("setlist-genre", setlistOptions.genre || event.setlist?.genre || "all");
    setFormValue("setlist-arrangement", setlistOptions.arrangement || event.setlist?.arrangement || "all");
    setFormValue("encore-count", setlistOptions.encoreCount || event.setlist?.encoreCount || 3);

    const posterOptions = event.posterOptions || {};
    setFormValue("poster-style", posterOptions.style || "auto");
    setFormValue("poster-palette", posterOptions.palette || "auto");
    setFormValue("poster-ratio", posterOptions.ratio || "portrait");
    $("poster-include-tagline").checked = posterOptions.includeTagline !== false;
    $("poster-include-setlist").checked = posterOptions.includeSetlist !== false;
  }

  function renderEditFields(event) {
    $("edit-event-title").value = event.title || "";
    $("edit-event-subtitle").value = event.subtitle || "";
    $("edit-event-tagline").value = event.tagline || "";
    $("edit-event-date").value = event.profile?.date || "";
    $("edit-event-venue").value = event.profile?.venue?.name || "";
    $("edit-event-concept").value = event.profile?.concept || "";
    $("edit-event-performers").value = (event.profile?.performers || []).join("\n");
  }

  function renderQuickDashboard(event) {
    const profile = event.profile || {};
    const venue = profile.venue || {};
    const setlist = event.setlist || {};
    $("quick-event-name").textContent = event.title || "UNTITLED EVENT";
    $("quick-event-artist").textContent = event.artistLabel || "ARTIST";
    $("quick-event-date").textContent = profile.date || "未設定";
    $("quick-event-venue").textContent = [venue.name, venue.city, venue.prefecture].filter(Boolean).join(" / ") || "未設定";
    $("quick-song-count").textContent = Number.isFinite(setlist.trackCount) ? `${setlist.trackCount}` : "—";
    $("quick-show-time").textContent = setlist.estimatedShowLabel ? String(setlist.estimatedShowLabel).replace(/\s/g, "") : "—";
    const preview = $("quick-setlist-preview");
    preview.replaceChildren();
    const songs = [...(setlist.mainSet || []), ...(setlist.encore || [])].slice(0, 6);
    if (!songs.length) {
      addTextElement(preview, "li", "", event.setlistError || "セットリスト未生成");
    } else {
      songs.forEach((song) => addTextElement(preview, "li", "", song.title || "Untitled"));
      if ((setlist.trackCount || 0) > songs.length) addTextElement(preview, "li", "quick-more", `ほか ${setlist.trackCount - songs.length} 曲`);
    }
  }

  function render(event) {
    syncControlsFromEvent(event);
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
    renderQuickDashboard(event);
    renderPoster(event);
    renderEditFields(event);
    updateFavoriteButton();
    $("saved-feedback").textContent = "";
    if (typeof renderCollection === "function") renderCollection();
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
      genre: $("setlist-genre").value,
      arrangement: $("setlist-arrangement").value,
      includeInstrumentals: $("setlist-include-instrumentals").checked,
      encoreCount: Number($("encore-count").value)
    };
  }

  function renderTrackList(containerId, songs, startNumber, section) {
    const container = $(containerId);
    container.replaceChildren();
    songs.forEach((rawSong, index) => {
      const song = window.CASongMetadata ? window.CASongMetadata.get(rawSong) : rawSong;
      const row = document.createElement("div");
      row.className = "setlist-track";
      row.dataset.songId = song.id;
      row.dataset.section = section;
      addTextElement(row, "span", "setlist-track-number", String(startNumber + index).padStart(2, "0"));
      const copy = document.createElement("div");
      copy.className = "setlist-track-copy";
      addTextElement(copy, "strong", "setlist-song-title", song.title);
      addTextElement(copy, "span", "setlist-song-meta", `${song.artistLabel} · ${song.year || "年不詳"} · ${song.release || "収録作品不詳"} · ${song.recordingCount || 0}収録記録`);
      row.appendChild(copy);
      const tags = document.createElement("span");
      tags.className = "song-tags";
      const genreStatusLabel = song.genreStatus === "user" ? "調整済" : (song.genreStatus === "unverified" ? "未確認" : `仮・${({high:"高",medium:"中",low:"低"})[song.genreConfidence] || "低"}確度`);
      const genreText = `${song.genreLabel || "ジャンル未確認"} · ${genreStatusLabel}`;
      addTextElement(tags, "span", `genre-pill genre-${song.genre || "unknown"}`, genreText);
      addTextElement(tags, "span", `energy-pill energy-${song.energy}`, ({ high: "アップテンポ", mid: "ミドル", ballad: "スロー", unknown: "曲調未確認" })[song.energy] || "曲調未確認");
      if (song.isInstrumental) addTextElement(tags, "span", "energy-pill", "インスト");
      row.appendChild(tags);
      const controls = document.createElement("div");
      controls.className = "setlist-edit-controls";
      const actions = [["↑", "上へ", "up"], ["↓", "下へ", "down"], ["差替", "別の曲に入れ替え", "replace"], [section === "main" ? "EN" : "本", section === "main" ? "アンコールへ" : "本編へ", "move"], ["×", "曲を削除", "remove"]];
      actions.forEach(([label, title, action]) => {
        const button = document.createElement("button");
        button.type = "button"; button.className = "setlist-edit-button"; button.textContent = label;
        button.title = title; button.setAttribute("aria-label", `${song.title}：${title}`);
        button.dataset.setlistAction = action; button.dataset.songId = song.id; button.dataset.section = section;
        controls.appendChild(button);
      });
      row.appendChild(controls); container.appendChild(row);
    });
  }

  const LIVE_SCRIPT_FIELDS = [
    ["opening", "OPENING / オープニング"], ["mc1", "MC 1 / 前半MC"],
    ["mc2", "MC 2 / 中盤MC"], ["mc3", "MC 3 / 終盤MC"],
    ["encore", "ENCORE / アンコール"], ["closing", "CLOSING / 終演後"]
  ];
  const LIVE_SCRIPT_DEFAULTS = {
    opening: "開演前アナウンスの後、オープニング映像からステージへ。照明が落ち、バンドの演奏とともにメンバーが登場。",
    mc1: "「こんばんは！」会場への挨拶。今日この場所に集まった観客への感謝を伝え、ここからのステージへの期待を高める。",
    mc2: "ここまでのステージを振り返り、楽曲にまつわるエピソードや今夜のテーマに触れる。次のブロックへ自然につなぐ。",
    mc3: "メンバー紹介やバンドへの感謝を交えながら、本編ラストへ。会場全体で楽しめるよう呼びかける。",
    encore: "本編終了後、客席からのアンコールを受けて再登場。観客への感謝を伝え、最後のブロックへ。",
    closing: "「今日は本当にありがとう！」再会を約束する言葉とともに最後の挨拶。退場アナウンス・エンディングSEへ。"
  };
  function ensureLiveScript() {
    if (!currentEvent) return null;
    if (!currentEvent.livePerformance || typeof currentEvent.livePerformance !== "object") currentEvent.livePerformance = { ...LIVE_SCRIPT_DEFAULTS };
    LIVE_SCRIPT_FIELDS.forEach(([key]) => { if (typeof currentEvent.livePerformance[key] !== "string") currentEvent.livePerformance[key] = LIVE_SCRIPT_DEFAULTS[key]; });
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(currentEvent.livePerformance.startTime || "")) {
      currentEvent.livePerformance.startTime = currentEvent.timePlan?.start || "18:00";
    }
    if (!currentEvent.livePerformance.productionCues || typeof currentEvent.livePerformance.productionCues !== "object") currentEvent.livePerformance.productionCues = {};
    if (typeof currentEvent.livePerformance.openingFilmEnabled !== "boolean") currentEvent.livePerformance.openingFilmEnabled = true;
    if (typeof currentEvent.livePerformance.endingFilmEnabled !== "boolean") currentEvent.livePerformance.endingFilmEnabled = true;
    if (!Number.isFinite(Number(currentEvent.livePerformance.openingFilmMinutes))) currentEvent.livePerformance.openingFilmMinutes = 3;
    if (!Number.isFinite(Number(currentEvent.livePerformance.endingFilmMinutes))) currentEvent.livePerformance.endingFilmMinutes = 3;
    if (!currentEvent.livePerformance.stageManager || typeof currentEvent.livePerformance.stageManager !== "object") currentEvent.livePerformance.stageManager = {};
    const stageDefaults = {
      left: "", center: "", right: "", rearLeft: "", rearCenter: "", rearRight: "",
      staffAssignments: "", stageChanges: ""
    };
    Object.entries(stageDefaults).forEach(([key, value]) => {
      if (typeof currentEvent.livePerformance.stageManager[key] !== "string") currentEvent.livePerformance.stageManager[key] = value;
    });
    if (!currentEvent.livePerformance.visualizer || typeof currentEvent.livePerformance.visualizer !== "object") currentEvent.livePerformance.visualizer = {};
    if (!/^#[0-9a-f]{6}$/i.test(currentEvent.livePerformance.visualizer.lightColor || "")) currentEvent.livePerformance.visualizer.lightColor = "#4b8fe8";
    if (typeof currentEvent.livePerformance.visualizer.screenText !== "string") currentEvent.livePerformance.visualizer.screenText = "";
    return currentEvent.livePerformance;
  }
  function elapsedLabel(totalSeconds) {
    const seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return `+${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }
  function clockLabel(startTime, offsetSeconds) {
    const [hours, minutes] = String(startTime || "18:00").split(":").map(Number);
    const base = (hours * 60 + minutes) * 60;
    const total = base + Math.max(0, Math.round(Number(offsetSeconds) || 0));
    const dayOffset = Math.floor(total / 86400);
    const daySeconds = total % 86400;
    const hh = String(Math.floor(daySeconds / 3600)).padStart(2, "0");
    const mm = String(Math.floor((daySeconds % 3600) / 60)).padStart(2, "0");
    return `${hh}:${mm}${dayOffset ? ` (+${dayOffset}日)` : ""}`;
  }
  function updateLiveVisualizer(previewTitle) {
    if (!currentEvent) return;
    const script = ensureLiveScript();
    const visual = script.visualizer;
    const colorField = $("visualizer-light-color");
    const screenField = $("visualizer-screen-text");
    if (colorField && document.activeElement !== colorField) colorField.value = visual.lightColor;
    if (screenField && document.activeElement !== screenField) screenField.value = visual.screenText;
    const stage = $("visualizer-stage");
    if (stage) stage.style.setProperty("--visualizer-light", visual.lightColor);
    const screen = $("visualizer-screen-label");
    if (screen) screen.textContent = visual.screenText.trim() || "LIVE VISUAL";
    const positions = script.stageManager || {};
    ["left", "center", "right", "rearLeft", "rearCenter", "rearRight"].forEach((key) => {
      const target = $(`visualizer-${key}`);
      if (target) target.textContent = positions[key] || "—";
    });
    const caption = $("visualizer-caption");
    if (caption) caption.textContent = previewTitle ? `PREVIEW：${previewTitle} ／ 配置・照明・スクリーンの演出イメージ` : "舞台配置と照明カラーを設定すると、ここに演出イメージが表示されます。";
  }
  let directorEntries = [];
  let directorIndex = -1;
  let directorTimer = null;
  let directorPlaying = false;
  function stopDirectorTimer() { if (directorTimer) { clearTimeout(directorTimer); directorTimer = null; } }
  function setDirectorButtons() {
    const active = directorIndex >= 0 && directorIndex < directorEntries.length;
    const set = (id, disabled) => { const el = $(id); if (el) el.disabled = disabled; };
    set("director-prev-button", !active || directorIndex === 0);
    set("director-next-button", !active || directorIndex >= directorEntries.length - 1);
    set("director-play-button", !active);
    set("director-stop-button", !active);
    const play = $("director-play-button"); if (play) play.textContent = directorPlaying ? "Ⅱ PAUSE" : "▶ RESUME";
  }
  function applyDirectorCue(entry) {
    if (!entry || !currentEvent) return;
    const script = ensureLiveScript();
    const cue = script.productionCues[entry.cueKey] || {};
    const lighting = String(cue.lighting || "").toLowerCase();
    const colorMap = [["blue", "#4b8fe8"], ["青", "#4b8fe8"], ["purple", "#b34bdb"], ["紫", "#b34bdb"], ["red", "#e34e54"], ["赤", "#e34e54"], ["gold", "#e5b84b"], ["金", "#e5b84b"], ["green", "#4ac7a1"], ["緑", "#4ac7a1"], ["white", "#e8edf5"], ["白", "#e8edf5"]];
    const match = colorMap.find(([word]) => lighting.includes(word));
    if (match) script.visualizer.lightColor = match[1];
    if (String(cue.video || "").trim()) script.visualizer.screenText = String(cue.video).trim().slice(0, 100);
    updateLiveVisualizer(entry.title);
    const title = $("director-current-title"), desc = $("director-current-description"), clock = $("director-current-clock"), elapsed = $("director-current-elapsed"), status = $("director-status");
    if (title) title.textContent = entry.title;
    if (desc) desc.textContent = [entry.description, cue.stage ? `STAGE：${cue.stage}` : "", cue.cue ? `CUE：${cue.cue}` : ""].filter(Boolean).join(" ／ ");
    if (clock) clock.textContent = `${clockLabel(script.startTime, entry.start)} – ${clockLabel(script.startTime, entry.end)}`;
    if (elapsed) elapsed.textContent = `${elapsedLabel(entry.start)} – ${elapsedLabel(entry.end)}`;
    if (status) status.textContent = `CUE ${directorIndex + 1} / ${directorEntries.length}`;
    const total = directorEntries[directorEntries.length - 1]?.end || 1;
    const bar = $("director-progress-bar"); if (bar) bar.style.width = `${Math.min(100, entry.end / total * 100)}%`;
    document.querySelectorAll(".live-script-item").forEach((item, index) => item.classList.toggle("director-active", index === directorIndex));
    const activeItem = document.querySelectorAll(".live-script-item")[directorIndex];
    if (activeItem) activeItem.scrollIntoView({ behavior: "smooth", block: "nearest" });
    setDirectorButtons();
  }
  function advanceDirector() {
    stopDirectorTimer();
    if (directorIndex >= directorEntries.length - 1) { directorPlaying = false; const status = $("director-status"); if (status) status.textContent = "SHOW COMPLETE"; setDirectorButtons(); return; }
    directorIndex += 1; applyDirectorCue(directorEntries[directorIndex]);
    if (directorPlaying) {
      const duration = Math.max(1200, (directorEntries[directorIndex].end - directorEntries[directorIndex].start) * 1000);
      directorTimer = setTimeout(advanceDirector, duration);
    }
  }
  function startDirector() {
    if (!currentEvent?.setlist) { showFeedback("先にセットリストを生成してください。"); return; }
    syncLiveScriptFields();
    directorEntries = Array.from(document.querySelectorAll("#live-script-timeline .live-script-item")).map((item) => ({
      title: item.querySelector(".live-script-item-copy > strong")?.textContent || "CUE",
      description: item.querySelector(".live-script-item-copy > p")?.textContent || "",
      start: 0, end: 0, cueKey: ""
    }));
    // Rebuild the exact timing/cue sequence from the rendered timeline's data attributes.
    directorEntries = window.__caDirectorTimeline || directorEntries;
    if (!directorEntries.length) { showFeedback("進行キューがありません。"); return; }
    stopDirectorTimer(); directorIndex = -1; directorPlaying = true;
    const status = $("director-status"); if (status) status.textContent = "SHOW RUNNING";
    advanceDirector();
  }
  function buildLiveTimeline() {
    const timeline = $("live-script-timeline"), summary = $("live-script-summary");
    if (!timeline || !summary) return;
    timeline.replaceChildren();
    if (!currentEvent?.setlist) { summary.textContent = "セットリストを生成すると、ここに進行表が表示されます。"; return; }
    const script = ensureLiveScript();
    LIVE_SCRIPT_FIELDS.forEach(([key]) => { const field = $(`live-script-${key}`); if (field && document.activeElement !== field) field.value = script[key]; });
    const startField = $("live-script-start-time");
    if (startField && document.activeElement !== startField) startField.value = script.startTime;
    const doorLabel = $("live-script-door-time");
    if (doorLabel) doorLabel.textContent = `開場 ${currentEvent.timePlan?.doors || "—"}`;
    [["live-opening-film-enabled", "openingFilmEnabled"], ["live-ending-film-enabled", "endingFilmEnabled"]].forEach(([id, key]) => { const field = $(id); if (field && document.activeElement !== field) field.checked = script[key]; });
    [["live-opening-film-duration", "openingFilmMinutes"], ["live-ending-film-duration", "endingFilmMinutes"]].forEach(([id, key]) => { const field = $(id); if (field && document.activeElement !== field) field.value = String(script[key]); });
    const stage = script.stageManager;
    [["stage-pos-left", "left"], ["stage-pos-center", "center"], ["stage-pos-right", "right"], ["stage-pos-rear-left", "rearLeft"], ["stage-pos-rear-center", "rearCenter"], ["stage-pos-rear-right", "rearRight"], ["stage-staff-assignments", "staffAssignments"], ["stage-change-notes", "stageChanges"]].forEach(([id, key]) => { const field = $(id); if (field && document.activeElement !== field) field.value = stage[key]; });
    updateLiveVisualizer();
    const entries = []; let cursorSeconds = 0;
    const add = (kind, title, description, durationMinutes, cueKey) => {
      const lengthSeconds = Math.max(0, Math.round((Number(durationMinutes) || 0) * 60));
      const stableCueKey = cueKey || `${kind}:${String(title).toLowerCase().replace(/\s+/g, "-")}`;
      entries.push({ kind, title, description, start: cursorSeconds, end: cursorSeconds + lengthSeconds, cueKey: stableCueKey });
      cursorSeconds += lengthSeconds;
    };
    const main = currentEvent.setlist.mainSet || [], encore = currentEvent.setlist.encore || [];
    if (script.openingFilmEnabled) add("film", "OPENING FILM / オープニングフィルム", "開演時の映像上映・暗転から本編への導入", Number(script.openingFilmMinutes) || 3, "film:opening");
    add("stage", "OPENING", script.opening, 2);
    const addSong = (song, index, section) => add("song", `${String(index + 1).padStart(2, "0")}  ${song.title}`, `${section} · ${song.artistLabel || song.artist || ""}`, Number(song.estimatedMinutes) || 4, `song:${song.id || song.compositionKey || song.title}`);
    main.forEach((song, index) => {
      addSong(song, index, "MAIN SET");
      if (index === Math.max(1, Math.floor(main.length * 0.28)) - 1) add("mc", "MC 1", script.mc1, 4);
      if (index === Math.max(2, Math.floor(main.length * 0.62)) - 1) add("mc", "MC 2", script.mc2, 4);
      if (index === main.length - 2 && main.length > 4) add("mc", "MC 3", script.mc3, 3);
    });
    if (encore.length) {
      add("stage", "ENCORE CALL / 転換", "本編終了・アンコール待ち・再登場", 4, "stage:encore-call");
      encore.forEach((song, index) => { if (index === 0) add("mc", "ENCORE MC", script.encore, 2, "mc:encore"); addSong(song, index, "ENCORE"); });
    }
    add("stage", "CLOSING", script.closing, 2);
    if (script.endingFilmEnabled) add("film", "ENDING FILM / エンディングフィルム", "終演後の映像上映・退場演出", Number(script.endingFilmMinutes) || 3, "film:ending");
    directorEntries = entries.map((entry) => ({ ...entry }));
    window.__caDirectorTimeline = directorEntries;
    entries.forEach((entry, entryIndex) => {
      const li = document.createElement("li"); li.className = `live-script-item live-script-${entry.kind}`;
      const time = document.createElement("span"); time.className = "live-script-time";
      const clock = document.createElement("strong"); clock.className = "live-script-clock"; clock.textContent = `${clockLabel(script.startTime, entry.start)} – ${clockLabel(script.startTime, entry.end)}`;
      const elapsed = document.createElement("small"); elapsed.className = "live-script-elapsed"; elapsed.textContent = `${elapsedLabel(entry.start)} – ${elapsedLabel(entry.end)}`;
      time.append(clock, elapsed);
      const body = document.createElement("div"); body.className = "live-script-item-copy";
      const heading = document.createElement("strong"); heading.textContent = entry.title;
      const detail = document.createElement("p"); detail.textContent = entry.description;
      body.append(heading, detail);
      const previewButton = document.createElement("button");
      previewButton.type = "button"; previewButton.className = "visualizer-preview-button"; previewButton.textContent = "PREVIEW THIS CUE";
      const previewStatus = document.createElement("span");
      previewStatus.className = "visualizer-preview-status";
      previewStatus.setAttribute("aria-live", "polite");
      previewButton.addEventListener("click", () => {
        const currentCue = script.productionCues[entry.cueKey] || {};
        const lightingText = String(currentCue.lighting || "").trim();
        const lighting = lightingText.toLowerCase();
        const colorMap = [["blue", "#4b8fe8"], ["青", "#4b8fe8"], ["purple", "#b34bdb"], ["紫", "#b34bdb"], ["red", "#e34e54"], ["赤", "#e34e54"], ["gold", "#e5b84b"], ["金", "#e5b84b"], ["green", "#4ac7a1"], ["緑", "#4ac7a1"], ["white", "#e8edf5"], ["白", "#e8edf5"]];
        const match = colorMap.find(([word]) => lighting.includes(word));
        const videoText = String(currentCue.video || "").trim();
        const stageText = String(currentCue.stage || "").trim();
        const cueText = String(currentCue.cue || "").trim();

        // Empty cue fields still preview the current base visualizer and stage-manager setup.
        if (match) script.visualizer.lightColor = match[1];
        if (videoText) script.visualizer.screenText = videoText.slice(0, 100);
        updateLiveVisualizer(entry.title);

        const applied = [];
        if (match) applied.push("照明");
        if (videoText) applied.push("映像");
        if (stageText) applied.push("ステージ指示");
        if (cueText) applied.push("合図・備考");
        const caption = $("visualizer-caption");
        if (caption) {
          caption.textContent = applied.length
            ? `PREVIEW：${entry.title} ／ 反映：${applied.join("・")}。未指定項目は現在の基本設定を維持しています。`
            : `PREVIEW：${entry.title} ／ 演出指示なし。現在の基本ステージ配置・照明・スクリーン設定でプレビュー中です。`;
        }
        previewStatus.textContent = applied.length
          ? `✓ プレビューに反映しました（${applied.join("・")}）`
          : "✓ 基本設定でプレビューしました（演出指示は未設定）";
        previewButton.textContent = "PREVIEWED";
        previewButton.setAttribute("aria-label", `${entry.title} のプレビューを表示しました`);
      });
      body.append(previewButton, previewStatus);
      const cue = script.productionCues[entry.cueKey] || {};
      const panel = document.createElement("details"); panel.className = "production-cue-panel";
      const panelTitle = document.createElement("summary"); panelTitle.textContent = "PRODUCTION CUES / 演出指示を編集";
      const cueGrid = document.createElement("div"); cueGrid.className = "production-cue-grid";
      [["lighting", "LIGHTING / 照明", "色・明るさ・暗転・スポットなど"], ["video", "VIDEO / 映像", "背景映像・スクリーン・映像切替など"], ["stage", "STAGE / ステージ", "立ち位置・登退場・楽器交換など"], ["cue", "CUE & NOTES / 合図・備考", "きっかけ・担当者への指示・注意事項"]].forEach(([field, label, placeholder]) => {
        const wrap = document.createElement("label"); wrap.className = "production-cue-field";
        const caption = document.createElement("span"); caption.textContent = label;
        const input = document.createElement("textarea"); input.rows = 2; input.maxLength = 800; input.placeholder = placeholder; input.value = typeof cue[field] === "string" ? cue[field] : "";
        input.dataset.cueKey = entry.cueKey; input.dataset.cueField = field;
        input.addEventListener("input", () => {
          if (!script.productionCues[entry.cueKey]) script.productionCues[entry.cueKey] = {};
          script.productionCues[entry.cueKey][field] = input.value.slice(0, 800);
          updateFavoriteButton();
        });
        wrap.append(caption, input); cueGrid.appendChild(wrap);
      });
      panel.append(panelTitle, cueGrid);

      const simplePanel = document.createElement("div");
      simplePanel.className = "simple-cue-panel";
      const simpleHeading = document.createElement("strong");
      simpleHeading.textContent = "かんたん演出設定";
      const simpleHelp = document.createElement("p");
      simpleHelp.className = "simple-cue-help";
      simpleHelp.textContent = "定型文を複数選択できます。自由入力も組み合わせられます。";
      const presetGroups = [
        ["照明", [
          ["light-red", "情熱的な赤い照明"],
          ["light-blue", "青い照明で幻想的に"],
          ["light-purple", "紫の照明でドラマチックに"],
          ["light-gold", "金色の照明で華やかに"],
          ["light-white", "白いスポットライトを中心に"],
          ["light-dark", "暗転からスポットライトで始める"]
        ]],
        ["映像", [
          ["video-title", "スクリーンに曲名を表示"],
          ["video-live", "ライブ映像をスクリーンに表示"],
          ["video-fire", "炎をイメージした映像"],
          ["video-stars", "星空・光粒の映像"],
          ["video-none", "スクリーンは暗転"]
        ]],
        ["ステージ", [
          ["stage-front", "サビでメンバー全員が前方へ"],
          ["stage-center", "メンバーが中央に集合"],
          ["stage-wide", "ステージ左右に広がる"],
          ["stage-stay", "基本位置のまま演奏"]
        ]],
        ["盛り上げ・演出", [
          ["effect-call", "客席とのコール＆レスポンス"],
          ["effect-confetti", "曲の終盤で紙吹雪"],
          ["effect-laser", "サビでレーザー演出"],
          ["effect-finale", "曲の最後に照明を一斉点灯"]
        ]]
      ];
      const savedIds = Array.isArray(cue.templateIds) ? cue.templateIds : [];
      const presetWrap = document.createElement("div");
      presetWrap.className = "simple-cue-presets";
      presetGroups.forEach(([groupName, choices]) => {
        const group = document.createElement("fieldset");
        group.className = "simple-cue-group";
        const legend = document.createElement("legend");
        legend.textContent = groupName;
        group.appendChild(legend);
        choices.forEach(([id, label]) => {
          const choice = document.createElement("label");
          choice.className = "simple-cue-choice";
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.checked = savedIds.includes(id);
          checkbox.addEventListener("change", () => {
            if (!script.productionCues[entry.cueKey]) script.productionCues[entry.cueKey] = {};
            const ids = new Set(Array.isArray(script.productionCues[entry.cueKey].templateIds) ? script.productionCues[entry.cueKey].templateIds : []);
            if (checkbox.checked) ids.add(id); else ids.delete(id);
            script.productionCues[entry.cueKey].templateIds = [...ids];
            updateFavoriteButton();
          });
          const span = document.createElement("span");
          span.textContent = label;
          choice.append(checkbox, span);
          group.appendChild(choice);
        });
        presetWrap.appendChild(group);
      });
      const memoLabel = document.createElement("label");
      memoLabel.className = "simple-cue-memo";
      const memoCaption = document.createElement("span");
      memoCaption.textContent = "自由入力・追加メモ";
      const memo = document.createElement("textarea");
      memo.rows = 2;
      memo.maxLength = 800;
      memo.placeholder = "例：サビでメンバー全員が前方へ。最後は全員でポーズ。";
      memo.value = typeof cue.simpleMemo === "string" ? cue.simpleMemo : "";
      memo.addEventListener("input", () => {
        if (!script.productionCues[entry.cueKey]) script.productionCues[entry.cueKey] = {};
        script.productionCues[entry.cueKey].simpleMemo = memo.value.slice(0, 800);
        updateFavoriteButton();
      });
      memoLabel.append(memoCaption, memo);
      simplePanel.append(simpleHeading, simpleHelp, presetWrap, memoLabel);
      body.appendChild(simplePanel);

      panel.append(panelTitle, cueGrid);
      body.appendChild(panel);
      li.append(time, body);
      timeline.appendChild(li);
    });
    const totalMinutes = Math.round(cursorSeconds / 60);
    const endTime = clockLabel(script.startTime, cursorSeconds);
    summary.textContent = `開演 ${script.startTime} → 終演予定 ${endTime} ／ 所要 約${Math.floor(totalMinutes / 60)}時間${totalMinutes % 60}分 ／ 全${currentEvent.setlist.trackCount}曲・MC／演出込み`;
    summary.dataset.endTime = endTime;
  }
  function syncLiveScriptFields() {
    if (!currentEvent?.setlist) return;
    const script = ensureLiveScript();
    LIVE_SCRIPT_FIELDS.forEach(([key]) => { const field = $(`live-script-${key}`); if (field) script[key] = field.value.slice(0, 1600); });
    const startField = $("live-script-start-time");
    if (startField && /^([01]\d|2[0-3]):[0-5]\d$/.test(startField.value)) script.startTime = startField.value;
    [["live-opening-film-enabled", "openingFilmEnabled"], ["live-ending-film-enabled", "endingFilmEnabled"]].forEach(([id, key]) => { const field = $(id); if (field) script[key] = field.checked; });
    [["live-opening-film-duration", "openingFilmMinutes"], ["live-ending-film-duration", "endingFilmMinutes"]].forEach(([id, key]) => { const field = $(id); if (field) script[key] = Number(field.value) || 3; });
    [["stage-pos-left", "left"], ["stage-pos-center", "center"], ["stage-pos-right", "right"], ["stage-pos-rear-left", "rearLeft"], ["stage-pos-rear-center", "rearCenter"], ["stage-pos-rear-right", "rearRight"], ["stage-staff-assignments", "staffAssignments"], ["stage-change-notes", "stageChanges"]].forEach(([id, key]) => { const field = $(id); if (field) script.stageManager[key] = field.value.slice(0, 1800); });
    const light = $("visualizer-light-color"), screenText = $("visualizer-screen-text");
    if (light) script.visualizer.lightColor = light.value;
    if (screenText) script.visualizer.screenText = screenText.value.slice(0, 100);
    updateLiveVisualizer(); buildLiveTimeline(); updateFavoriteButton();
  }
  function copyLiveScript() {
    if (!currentEvent?.setlist) { showFeedback("先にセットリストを生成してください。"); return; }
    syncLiveScriptFields(); const script = ensureLiveScript();
    const lines = [`【${currentEvent.title || "LIVE"} — SHOW SCRIPT】`, `進行予定：${$("live-script-summary").textContent}`, "", ...LIVE_SCRIPT_FIELDS.flatMap(([key, label]) => [`【${label}】`, script[key], ""]), "【MAIN SET】", ...(currentEvent.setlist.mainSet || []).map((song, i) => `${String(i + 1).padStart(2, "0")}. ${song.title}`), "【ENCORE】", ...(currentEvent.setlist.encore || []).map((song, i) => `EN${i + 1}. ${song.title}`), "", "【TIMETABLE】", ...Array.from($("live-script-timeline").querySelectorAll(".live-script-item")).map((item) => item.innerText.replace(/\\n/g, " / ")), "", "【PRODUCTION CUES】", ...Object.entries(script.productionCues || {}).flatMap(([key, cue]) => [`■ ${key}`, `照明: ${cue.lighting || "—"}`, `映像: ${cue.video || "—"}`, `ステージ: ${cue.stage || "—"}`, `合図・備考: ${cue.cue || "—"}`, ""]), "【LIVE VISUALIZER】", `照明カラー: ${script.visualizer.lightColor}`, `スクリーン表示: ${script.visualizer.screenText || "LIVE VISUAL"}`, "", "【STAGE MAP】", `上手・左: ${script.stageManager.left || "—"}`, `中央: ${script.stageManager.center || "—"}`, `下手・右: ${script.stageManager.right || "—"}`, `後方左: ${script.stageManager.rearLeft || "—"}`, `後方中央: ${script.stageManager.rearCenter || "—"}`, `後方右: ${script.stageManager.rearRight || "—"}`, "", "【STAFF ASSIGNMENTS】", script.stageManager.staffAssignments || "未設定", "", "【STAGE CHANGE】", script.stageManager.stageChanges || "未設定", "", "※架空の演出・進行案です。実際の公演内容や本人の発言を示すものではありません。"];
    navigator.clipboard.writeText(lines.join("\n")).then(() => showFeedback("SHOW SCRIPTをコピーしました。")).catch(() => showFeedback("コピーできませんでした。ブラウザの権限をご確認ください。"));
  }

  function renderSetlist(event) {
    const library = window.CA_EVENT_SONGS;
    const setlist = event.setlist;
    if (!setlist) {
      $("setlist-summary").textContent = "セットリストは未生成です";
      $("setlist-duration").textContent = "—";
      $("setlist-duration-note").textContent = "条件に一致する曲数をご確認ください。";
      $("main-set-count").textContent = "—";
      $("encore-set-count").textContent = "—";
      $("setlist-main-list").replaceChildren();
      $("setlist-encore-list").replaceChildren();
      $("setlist-disclaimer").textContent = event.setlistError || "セットリストを生成してください。";
      buildLiveTimeline();
      return;
    }
    const playableCount = typeof library.getPlayableCount === "function" ? library.getPlayableCount() : library.songs.length;
    const instrumentalCount = typeof library.getInstrumentalCount === "function" ? library.getInstrumentalCount() : library.songs.length - playableCount;
    const uniqueCount = typeof library.getUniqueCompositionCount === "function" ? library.getUniqueCompositionCount() : library.songs.length;
    const recordingCount = typeof library.getRecordingCount === "function" ? library.getRecordingCount() : library.songs.length;
    $("song-library-count").textContent = `${uniqueCount} SONGS / ${recordingCount} RECORDINGS / ${instrumentalCount} INST`;
    $("setlist-summary").textContent = `全${setlist.trackCount}曲 / 本編${setlist.mainCount}曲 + アンコール${setlist.encoreCount}曲`;
    $("setlist-duration").textContent = `約${setlist.estimatedShowLabel}`;
    $("setlist-duration-note").textContent = `楽曲分 約${setlist.estimatedSongMinutes}分 + MC・転換 約${setlist.mcAndTransitionMinutes}分`;
    $("main-set-count").textContent = `${String(setlist.mainCount).padStart(2, "0")} TRACKS`;
    $("encore-set-count").textContent = `${String(setlist.encoreCount).padStart(2, "0")} TRACKS`;
    renderTrackList("setlist-main-list", setlist.mainSet, 1, "main");
    renderTrackList("setlist-encore-list", setlist.encore, setlist.mainCount + 1, "encore");
    const encoreGroup = document.querySelector(".encore-group");
    if (encoreGroup) encoreGroup.hidden = !setlist.encore.length;
    renderSetlistVersions();
    buildLiveTimeline();
    const genreNote = setlist.genre && setlist.genre !== "all" ? `ジャンル：${setlist.genreLabel}。` : "ジャンル指定なし。";
    const arrangementNote = setlist.arrangement && setlist.arrangement !== "all" ? `編成：${setlist.arrangementLabel}。` : "";
    const instrumentalNote = setlist.includeInstrumentals ? "インスト曲を候補に含めています。" : "インスト曲は通常選曲から除外しています。";
    $("setlist-disclaimer").textContent = `${setlist.artistScope} / ${setlist.styleLabel}。${genreNote}${arrangementNote}${setlist.durationNote} ${instrumentalNote}楽曲データは通常のCD Album／Singleを基準に整理し、SAMPLER・店頭演奏用・放送／販促盤・カラオケ等は通常選曲から除外しています。ジャンル・曲調・編成は既存タグと作品情報等に基づく仮分類を含むため、下のSONG TAG EDITORで確認・修正できます。公式ディスコグラフィーの完全収録を保証しません。${setlist.disclaimer}`;
  }

  let setlistPickerTarget = null;

  function getSetlistPickerSongs() {
    const library = window.CA_EVENT_SONGS;
    const rawSongs = typeof library?.getSongs === "function" ? library.getSongs() : (library?.songs || []);
    const songs = window.CASongMetadata ? window.CASongMetadata.getAll(rawSongs) : rawSongs;
    const setlist = currentEvent?.setlist;
    if (!setlist) return [];
    const used = new Set([...setlist.mainSet, ...setlist.encore].map((song) => song.compositionKey || song.id));
    const query = ($("setlist-song-search").value || "").trim().toLocaleLowerCase();
    const artistKey = currentEvent.artistKey;
    return songs.filter((song) => {
      if (song.isKaraoke || song.isExcludedFromSetlist) return false;
      if (artistKey !== "allstars" && song.artist !== artistKey) return false;
      if (artistKey === "allstars" && !["ca", "chage", "aska", "multimax"].includes(song.artist)) return false;
      if (song.isInstrumental && !setlist.includeInstrumentals) return false;
      const key = song.compositionKey || song.id;
      if (used.has(key)) return false;
      if (!query) return true;
      return `${song.title} ${song.artistLabel} ${song.release || ""} ${song.year || ""}`.toLocaleLowerCase().includes(query);
    }).sort((a, b) => `${a.artistLabel}${a.title}`.localeCompare(`${b.artistLabel}${b.title}`, "ja"));
  }

  function renderSetlistSongPicker() {
    const select = $("setlist-song-results");
    if (!select) return;
    const songs = getSetlistPickerSongs();
    select.replaceChildren();
    songs.forEach((song) => {
      const option = document.createElement("option");
      option.value = song.id;
      option.textContent = `${song.title} — ${song.artistLabel} · ${song.year || "年不詳"}`;
      select.appendChild(option);
    });
    $("setlist-song-picker-empty").hidden = songs.length > 0;
    $("setlist-song-picker-count").textContent = `${songs.length}曲`;
    $("setlist-song-apply-button").disabled = songs.length === 0;
  }

  function openSetlistSongPicker(target) {
    if (!currentEvent?.setlist) {
      showFeedback("先にセットリストを生成してください。");
      return;
    }
    setlistPickerTarget = target;
    $("setlist-song-search").value = "";
    $("setlist-song-picker-title").textContent = target.songId
      ? "入れ替える楽曲を選択"
      : `${target.section === "main" ? "本編" : "アンコール"}に追加する楽曲を選択`;
    $("setlist-song-apply-button").textContent = target.songId ? "この曲に入れ替える" : "セットリストに追加";
    $("setlist-song-picker").hidden = false;
    renderSetlistSongPicker();
    $("setlist-song-search").focus();
  }

  function applySetlistSongPicker() {
    if (!currentEvent?.setlist || !setlistPickerTarget) return;
    const selectedId = $("setlist-song-results").value;
    if (!selectedId) return;
    const library = window.CA_EVENT_SONGS;
    const raw = library.getSong(selectedId);
    const song = window.CASongMetadata ? window.CASongMetadata.get(raw) : raw;
    if (!song) {
      showFeedback("選択した楽曲を読み込めませんでした。");
      return;
    }
    const setlist = currentEvent.setlist;
    const key = song.compositionKey || song.id;
    const duplicate = [...setlist.mainSet, ...setlist.encore].some((item) => (item.compositionKey || item.id) === key);
    if (duplicate) {
      showFeedback("同じ楽曲はセットリストに重複して追加できません。");
      return;
    }
    if (setlistPickerTarget.songId) {
      const source = setlistPickerTarget.section === "main" ? setlist.mainSet : setlist.encore;
      const index = source.findIndex((item) => item.id === setlistPickerTarget.songId);
      if (index < 0) return;
      source[index] = song;
    } else {
      if (setlist.mainSet.length + setlist.encore.length >= 30) {
        showFeedback("セットリストは最大30曲までです。");
        return;
      }
      (setlistPickerTarget.section === "main" ? setlist.mainSet : setlist.encore).push(song);
    }
    $("setlist-song-picker").hidden = true;
    setlistPickerTarget = null;
    refreshEditedSetlist("楽曲を追加／入れ替えました。お気に入りに保存すると変更が残ります。");
  }

  function handleSetlistPickerActions(event) {
    const button = event.target.closest("button[data-picker-section]");
    if (button) {
      openSetlistSongPicker({ section: button.dataset.pickerSection });
      return;
    }
    if (event.target.closest(".setlist-song-picker-close")) {
      $("setlist-song-picker").hidden = true;
      setlistPickerTarget = null;
    }
  }

  function cloneSetlist(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getSetlistVersions() {
    if (!currentEvent) return [];
    if (!Array.isArray(currentEvent.setlistVersions)) currentEvent.setlistVersions = [];
    return currentEvent.setlistVersions;
  }

  function renderSetlistVersions() {
    const versions = getSetlistVersions();
    const loadSelect = $("setlist-version-load");
    const compareA = $("setlist-version-compare-a");
    const compareB = $("setlist-version-compare-b");
    if (!loadSelect || !compareA || !compareB) return;

    [loadSelect, compareA, compareB].forEach((select) => {
      const previous = select.value;
      select.replaceChildren();
      versions.forEach((version) => {
        const option = document.createElement("option");
        option.value = version.id;
        const count = (version.setlist?.mainSet?.length || 0) + (version.setlist?.encore?.length || 0);
        option.textContent = `${version.name}（${count}曲）`;
        select.appendChild(option);
      });
      if (versions.some((version) => version.id === previous)) select.value = previous;
    });

    if (versions.length >= 2) {
      if (!compareA.value) compareA.selectedIndex = 0;
      if (!compareB.value || compareB.value === compareA.value) compareB.selectedIndex = 1;
    }
    $("setlist-version-count").textContent = `${versions.length} / 20 VERSIONS`;
    $("setlist-version-load-button").disabled = versions.length === 0;
    $("setlist-version-duplicate-button").disabled = versions.length === 0;
    $("setlist-version-compare-button").disabled = versions.length < 2;
    $("setlist-version-empty").hidden = versions.length > 0;
  }

  function saveSetlistVersion() {
    if (!currentEvent?.setlist) {
      showFeedback("先にセットリストを生成してください。");
      return;
    }
    const versions = getSetlistVersions();
    if (versions.length >= 20) {
      showFeedback("保存できるセットリスト案は20件までです。不要な案を整理してください。");
      return;
    }
    const suggested = `セットリスト案 ${versions.length + 1}`;
    const name = window.prompt("保存するセットリスト案の名前を入力してください。", suggested);
    if (name === null) return;
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) {
      showFeedback("セットリスト案の名前を入力してください。");
      return;
    }
    versions.push({
      id: `setlist-${Date.now().toString(36)}-${versions.length}`,
      name: cleanName,
      savedAt: new Date().toISOString(),
      setlist: cloneSetlist(currentEvent.setlist)
    });
    renderSetlistVersions();
    updateFavoriteButton();
    showFeedback(`「${cleanName}」を保存しました。イベントをMY COLLECTIONに保存すると、案も一緒に保存されます。`);
  }

  function loadSetlistVersion() {
    const version = getSetlistVersions().find((item) => item.id === $("setlist-version-load").value);
    if (!version?.setlist) return;
    currentEvent.setlist = cloneSetlist(version.setlist);
    refreshEditedSetlist(`「${version.name}」を現在のセットリストに読み込みました。イベントを保存すると反映されます。`);
    renderSetlistVersions();
  }

  function duplicateSetlistVersion() {
    const versions = getSetlistVersions();
    const source = versions.find((item) => item.id === $("setlist-version-load").value);
    if (!source?.setlist) return;
    if (versions.length >= 20) {
      showFeedback("保存できるセットリスト案は20件までです。");
      return;
    }
    const name = window.prompt("複製するセットリスト案の名前を入力してください。", `${source.name} コピー`);
    if (name === null) return;
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) {
      showFeedback("セットリスト案の名前を入力してください。");
      return;
    }
    versions.push({
      id: `setlist-${Date.now().toString(36)}-${versions.length}`,
      name: cleanName,
      savedAt: new Date().toISOString(),
      setlist: cloneSetlist(source.setlist)
    });
    renderSetlistVersions();
    $("setlist-version-load").value = versions[versions.length - 1].id;
    updateFavoriteButton();
    showFeedback(`「${source.name}」を「${cleanName}」として複製しました。`);
  }

  function compareSetlistVersions() {
    const versions = getSetlistVersions();
    const a = versions.find((item) => item.id === $("setlist-version-compare-a").value);
    const b = versions.find((item) => item.id === $("setlist-version-compare-b").value);
    const output = $("setlist-version-comparison");
    output.replaceChildren();
    if (!a?.setlist || !b?.setlist || a.id === b.id) {
      output.hidden = true;
      showFeedback("比較する異なる2つのセットリスト案を選択してください。");
      return;
    }
    const makeSummary = (version) => {
      const main = version.setlist.mainSet || [];
      const encore = version.setlist.encore || [];
      const all = [...main, ...encore];
      const minutes = version.setlist.estimatedShowMinutes || 0;
      return { version, main, encore, all, minutes };
    };
    const left = makeSummary(a);
    const right = makeSummary(b);
    const table = document.createElement("div");
    table.className = "setlist-compare-grid";
    [left, right].forEach((item) => {
      const card = document.createElement("article");
      card.className = "setlist-compare-card";
      const heading = document.createElement("h4");
      heading.textContent = item.version.name;
      const stats = document.createElement("p");
      stats.textContent = `全${item.all.length}曲 ／ 本編${item.main.length}曲 ／ アンコール${item.encore.length}曲 ／ 約${item.minutes}分`;
      const mainHeading = document.createElement("strong");
      mainHeading.textContent = "MAIN SET";
      const mainList = document.createElement("ol");
      item.main.forEach((song) => {
        const li = document.createElement("li");
        li.textContent = song.title;
        mainList.appendChild(li);
      });
      const encoreHeading = document.createElement("strong");
      encoreHeading.textContent = "ENCORE";
      const encoreList = document.createElement("ol");
      item.encore.forEach((song) => {
        const li = document.createElement("li");
        li.textContent = song.title;
        encoreList.appendChild(li);
      });
      card.append(heading, stats, mainHeading, mainList, encoreHeading, encoreList);
      table.appendChild(card);
    });
    output.appendChild(table);
    output.hidden = false;
    showFeedback(`「${a.name}」と「${b.name}」を比較しています。`);
  }

  function refreshEditedSetlist(message = "セットリストを編集しました。") {
    const setlist = currentEvent?.setlist;
    if (!setlist) return;
    setlist.mainCount = setlist.mainSet.length;
    setlist.encoreCount = setlist.encore.length;
    setlist.trackCount = setlist.mainCount + setlist.encoreCount;
    const all = [...setlist.mainSet, ...setlist.encore];
    setlist.estimatedSongMinutes = Math.round(all.reduce((sum, song) => sum + (Number(song.estimatedMinutes) || 4), 0));
    setlist.mcAndTransitionMinutes = 14 + Math.round(setlist.trackCount * 0.35);
    const minutes = setlist.estimatedSongMinutes + setlist.mcAndTransitionMinutes;
    setlist.estimatedShowMinutes = minutes;
    setlist.estimatedShowLabel = minutes >= 60 ? `${Math.floor(minutes / 60)}時間${minutes % 60}分` : `${minutes}分`;
    renderSetlist(currentEvent); renderPoster(currentEvent); updateFavoriteButton();
    showFeedback(message);
  }

  function handleSetlistEdit(event) {
    const button = event.target.closest("button[data-setlist-action]");
    if (!button || !currentEvent?.setlist) return;
    const action = button.dataset.setlistAction;
    const { songId, section } = button.dataset;
    const setlist = currentEvent.setlist;
    const source = section === "main" ? setlist.mainSet : setlist.encore;
    const index = source.findIndex((song) => song.id === songId);
    if (index < 0) return;
    if (action === "up" || action === "down") {
      const next = index + (action === "up" ? -1 : 1);
      if (next < 0 || next >= source.length) return;
      [source[index], source[next]] = [source[next], source[index]];
    } else if (action === "move") {
      const [song] = source.splice(index, 1);
      (section === "main" ? setlist.encore : setlist.mainSet).push(song);
    } else if (action === "replace") {
      const currentSong = source[index];
      setlistPickerTarget = { section, songId, compositionKey: currentSong.compositionKey || currentSong.id };
      openSetlistSongPicker(setlistPickerTarget);
      return;
    } else if (action === "remove") {
      if (setlist.trackCount <= 8) { showFeedback("最低8曲は残してください。"); return; }
      source.splice(index, 1);
    }
    refreshEditedSetlist("セットリストを編集しました。変更はイベントをお気に入りに保存すると反映されます。");
  }

  function regenerateSetlist() {
    if (!currentEvent) return;
    try {
      currentEvent.setlistOptions = getSetlistOptions();
      currentEvent.setlist = window.CASetlistGenerator.create(currentEvent, currentEvent.setlistOptions);
      currentEvent.setlistError = "";
      renderSetlist(currentEvent);
      renderPoster(currentEvent);
      updateFavoriteButton();
      showFeedback("セットリストを再生成しました。イベント名と開催概要はそのままです。");
      setStatus("SETLIST RE-GENERATED ✓");
    } catch (error) {
      currentEvent.setlist = null;
      currentEvent.setlistError = error.message || "セットリストを生成できませんでした。";
      renderSetlist(currentEvent);
      updateFavoriteButton();
      showFeedback(currentEvent.setlistError);
    }
  }

  function renderSongMetadataEditor() {
    const list = $("song-meta-list");
    if (!list || !window.CA_EVENT_SONGS || !window.CASongMetadata) return;
    const query = ($("song-meta-search").value || "").trim().toLowerCase();
    const artistFilter = $("song-meta-artist").value;
    const rawSongs = window.CA_EVENT_SONGS.getSongs();
    const songs = window.CASongMetadata.getAll(rawSongs);
    const filtered = songs.filter((song) => {
      if (artistFilter !== "all" && song.artist !== artistFilter) return false;
      if (!query) return true;
      return `${song.title} ${song.release} ${song.artistLabel} ${song.year}`.toLowerCase().includes(query);
    });
    const labels = window.CASongMetadata.genres;
    const arrangements = window.CASongMetadata.arrangements;
    const energies = window.CASongMetadata.energy;
    const makeSelect = (field, choices, value, songId) => {
      const select = document.createElement("select");
      select.dataset.songId = songId;
      select.dataset.metaField = field;
      Object.entries(choices).forEach(([key, label]) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = label;
        option.selected = key === value;
        select.appendChild(option);
      });
      return select;
    };
    list.replaceChildren();
    const visibleSongs = filtered.slice(0, 140);
    visibleSongs.forEach((song) => {
      const row = document.createElement("div");
      row.className = "song-meta-row";
      const info = document.createElement("div");
      info.className = "song-meta-info";
      addTextElement(info, "strong", "", song.title);
      addTextElement(info, "span", "", `${song.artistLabel} · ${song.year || "年不詳"} · ${song.release || "収録作品不詳"} · ${song.recordingCount || 0}収録記録`);
      const selects = document.createElement("div");
      selects.className = "song-meta-selects";
      selects.appendChild(makeSelect("genre", labels, song.genre, song.id));
      selects.appendChild(makeSelect("energy", energies, song.energy, song.id));
      selects.appendChild(makeSelect("arrangement", arrangements, song.arrangement, song.id));
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "song-meta-reset";
      reset.dataset.songReset = song.id;
      reset.textContent = "DEFAULT";
      row.append(info, selects, reset);
      list.appendChild(row);
    });
    const instrumentalCount = songs.filter((song) => song.isInstrumental).length;
    const karaokeCount = songs.filter((song) => song.isKaraoke).length;
    const genreCounts = songs.reduce((counts, song) => { counts[song.genre] = (counts[song.genre] || 0) + 1; return counts; }, {});
    const remaining = Math.max(0, filtered.length - visibleSongs.length);
    const showingNote = remaining ? ` · FIRST ${visibleSongs.length} SHOWN — SEARCH TO NARROW` : "";
    const recordingCount = window.CA_EVENT_SONGS.getRecordingCount();
    $("song-meta-count").textContent = `${filtered.length} MATCHES / ${songs.length} SONGS · ${recordingCount} RECORDINGS · ${instrumentalCount} INSTRUMENTAL · ${karaokeCount} KARAOKE (EXCLUDED) · ${Object.keys(genreCounts).length} GENRE LABELS · ${window.CASongMetadata.getOverrideCount()} CUSTOMIZED${showingNote}`;
    const undoButton = $("undo-song-meta-reset-button");
    if (undoButton) undoButton.disabled = !window.CASongMetadata.canUndoReset();
    const instrumentals = window.CA_EVENT_SONGS.getInstrumentalCount();
    const uniqueCount = window.CA_EVENT_SONGS.getUniqueCompositionCount();
    const libraryBadge = $("song-library-count");
    if (libraryBadge) libraryBadge.textContent = `${uniqueCount} SONGS / ${recordingCount} RECORDINGS / ${instrumentals} INST`;
  }

  function handleSongMetadataChange(event) {
    const select = event.target.closest("select[data-song-id][data-meta-field]");
    if (select) {
      const patch = { [select.dataset.metaField]: select.value };
      try {
        window.CASongMetadata.update(select.dataset.songId, patch);
        $("song-meta-feedback").textContent = "分類を保存しました。次回のセットリスト再生成から選曲条件に反映されます。";
        renderSongMetadataEditor();
        if (currentEvent) {
          renderSetlist(currentEvent);
          updateFavoriteButton();
        }
      } catch (error) {
        $("song-meta-feedback").textContent = error.message || "分類を保存できませんでした。";
      }
      return;
    }
    const reset = event.target.closest("button[data-song-reset]");
    if (reset) {
      window.CASongMetadata.resetOne(reset.dataset.songReset);
      renderSongMetadataEditor();
      if (currentEvent) renderSetlist(currentEvent);
      $("song-meta-feedback").textContent = "この曲の分類を初期値に戻しました。";
    }
  }

  function exportSongMetadata() {
    const payload = window.CASongMetadata.exportData();
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(payload, `ca-event-song-tags-${date}.json`);
    $("song-meta-feedback").textContent = "楽曲分類のカスタマイズをJSONで書き出しました。";
  }

  async function importSongMetadata() {
    const file = $("song-meta-import-file").files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      $("song-meta-feedback").textContent = "ファイルが大きすぎます。1 MB以下のJSONを選択してください。";
      return;
    }
    try {
      const imported = window.CASongMetadata.importText(await file.text(), "merge");
      renderSongMetadataEditor();
      if (currentEvent) renderSetlist(currentEvent);
      $("song-meta-feedback").textContent = `${imported}曲分の分類を読み込みました。`;
      $("song-meta-import-file").value = "";
    } catch (error) {
      $("song-meta-feedback").textContent = error.message || "分類バックアップを読み込めませんでした。";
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
      updateFavoriteButton();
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

  function downloadEventTicket() {
    try {
      if (!currentEvent) throw new Error("先にイベントを生成してください。");
      const svg = window.CAPosterStudio.renderTicket(currentEvent, getPosterOptions());
      window.CAPosterStudio.downloadSvg(svg, `CA-Event-Ticket-${safeFilename(currentEvent.title)}.svg`);
      showFeedback("チケット風デザインをSVG形式で保存しました。※サンプルデザインです。");
    } catch (error) {
      showFeedback(error.message || "チケットデザインを保存できませんでした。");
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
      `${event.artistLabel} / ${setlist.styleLabel} / ${setlist.genreLabel || "ジャンル指定なし"} / ${setlist.arrangementLabel || "編成指定なし"}`,
      "",
      "【MAIN SET】",
      ...setlist.mainSet.map((song, index) => { const tagged = window.CASongMetadata ? window.CASongMetadata.get(song) : song; return `${String(index + 1).padStart(2, "0")}. ${tagged.title} — ${tagged.artistLabel}（${tagged.year} / ${tagged.release} / ${tagged.genreLabel || "ジャンル未確認"}）`; }),
      "",
      "【ENCORE】",
      ...setlist.encore.map((song, index) => { const tagged = window.CASongMetadata ? window.CASongMetadata.get(song) : song; return `${String(setlist.mainCount + index + 1).padStart(2, "0")}. ${tagged.title} — ${tagged.artistLabel}（${tagged.year} / ${tagged.release} / ${tagged.genreLabel || "ジャンル未確認"}）`; }),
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

  function comparableEvent(event) {
    const copy = JSON.parse(JSON.stringify(event));
    delete copy._savedAt;
    return copy;
  }

  function updateFavoriteButton() {
    const button = $("favorite-button");
    if (!currentEvent) {
      button.classList.remove("is-saved");
      button.innerHTML = 'SAVE TO MY COLLECTION <span>♡</span>';
      return;
    }
    const saved = window.CAEventCollection && window.CAEventCollection.find(currentEvent.id);
    if (!saved) {
      button.classList.remove("is-saved");
      button.innerHTML = 'SAVE TO MY COLLECTION <span>♡</span>';
      return;
    }
    const same = JSON.stringify(comparableEvent(saved)) === JSON.stringify(comparableEvent(currentEvent));
    button.classList.add("is-saved");
    button.innerHTML = same ? 'SAVED TO MY COLLECTION <span>♥</span>' : 'UPDATE SAVED EVENT <span>↻</span>';
  }

  function saveFavorite() {
    if (!currentEvent) return;
    try {
      const alreadySaved = Boolean(window.CAEventCollection.find(currentEvent.id));
      window.CAEventCollection.save(currentEvent);
      updateFavoriteButton();
      renderCollection();
      showFeedback(alreadySaved
        ? "保存済みイベントを更新しました。MY COLLECTIONにも反映されています。"
        : "イベントをMY COLLECTIONに保存しました。このブラウザに保存されています。");
    } catch (error) {
      showFeedback(error.message || "保存できませんでした。ブラウザのストレージ設定をご確認ください。");
    }
  }

  function downloadJson(payload, filename) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function formatSavedDate(value) {
    if (!value) return "保存日時不明";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "保存日時不明";
    return `SAVED ${date.toLocaleDateString("ja-JP")}`;
  }

  function renderCollection() {
    if (!window.CAEventCollection || !$("collection-list")) return;
    const events = window.CAEventCollection.getAll();
    const list = $("collection-list");
    list.replaceChildren();
    $("collection-count").textContent = `${events.length} / ${window.CAEventCollection.maxEvents} EVENTS`;
    $("collection-empty").hidden = events.length > 0;
    list.hidden = events.length === 0;

    events.forEach((event) => {
      const card = document.createElement("article");
      card.className = "collection-card";

      const artwork = document.createElement("div");
      artwork.className = "collection-card-artwork";
      artwork.setAttribute("aria-label", `${event.title} のポスターイメージ`);
      try {
        const posterOptions = { style: "auto", palette: "auto", ratio: "portrait", ...(event.posterOptions || {}) };
        artwork.dataset.ratio = posterOptions.ratio;
        artwork.innerHTML = window.CAPosterStudio.render(event, posterOptions);
      } catch (error) {
        artwork.classList.add("collection-card-artwork-fallback");
        artwork.textContent = "C&A EVENT";
      }

      const body = document.createElement("div");
      body.className = "collection-card-body";
      const top = document.createElement("div");
      top.className = "collection-card-topline";
      const artist = document.createElement("span");
      artist.textContent = event.artistLabel || "C&A EVENT";
      const saved = document.createElement("span");
      saved.textContent = formatSavedDate(event._savedAt || event.createdAt);
      top.append(artist, saved);

      const title = document.createElement("h3");
      title.textContent = event.title;
      const subtitle = document.createElement("p");
      subtitle.className = "collection-card-subtitle";
      subtitle.textContent = event.subtitle || event.tagline || "";

      const meta = document.createElement("div");
      meta.className = "collection-card-meta";
      const profile = event.profile || {};
      const venue = profile.venue || {};
      const metaItems = [
        profile.date || "開催日未設定",
        venue.name || "会場未設定",
        event.setlist ? `${event.setlist.trackCount || 0} SONGS` : "SETLIST 未生成"
      ];
      metaItems.forEach((value) => {
        const item = document.createElement("span");
        item.textContent = value;
        meta.appendChild(item);
      });

      const actions = document.createElement("div");
      actions.className = "collection-card-actions";
      [
        ["load", "LOAD & EDIT"],
        ["export", "EXPORT JSON"],
        ["delete", "DELETE"]
      ].forEach(([action, label]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = action === "load" ? "collection-load-button" : action === "delete" ? "collection-delete-button" : "collection-export-button";
        button.dataset.action = action;
        button.dataset.id = event.id;
        button.textContent = label;
        actions.appendChild(button);
      });

      body.append(top, title, subtitle, meta, actions);
      card.append(artwork, body);
      list.appendChild(card);
    });
  }

  function loadCollectionEvent(id) {
    const saved = window.CAEventCollection.find(id);
    if (!saved) {
      setCollectionFeedback("イベントが見つかりませんでした。コレクションを更新してください。");
      renderCollection();
      return;
    }
    currentEvent = JSON.parse(JSON.stringify(saved));
    render(currentEvent);
    setStatus("LOADED FROM MY COLLECTION ✓");
    showFeedback("保存したイベントを読み込みました。編集後に「UPDATE SAVED EVENT」で更新できます。");
    $("event-edit-details").open = false;
    if (window.matchMedia("(max-width: 820px)").matches) {
      $("result-content").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setCollectionFeedback(message) {
    $("collection-feedback").textContent = message;
  }

  function handleCollectionAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    const action = button.dataset.action;
    if (action === "load") {
      loadCollectionEvent(id);
    } else if (action === "delete") {
      const saved = window.CAEventCollection.find(id);
      if (!saved || !window.confirm(`「${saved.title}」をMY COLLECTIONから削除しますか？`)) return;
      window.CAEventCollection.remove(id);
      renderCollection();
      updateFavoriteButton();
      setCollectionFeedback("イベントを削除しました。");
    } else if (action === "export") {
      const saved = window.CAEventCollection.find(id);
      if (!saved) return;
      const payload = window.CAEventCollection.makeBackup([saved]);
      downloadJson(payload, `ca-event-${safeFilename(saved.title)}.json`);
      setCollectionFeedback("選択したイベントをJSONで書き出しました。");
    }
  }

  function exportCollection() {
    const events = window.CAEventCollection.getAll();
    if (!events.length) {
      setCollectionFeedback("バックアップするイベントがありません。");
      return;
    }
    const payload = window.CAEventCollection.makeBackup(events);
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(payload, `ca-event-generator-backup-${date}.json`);
    setCollectionFeedback(`${events.length}件のイベントをJSONバックアップしました。`);
  }

  async function importCollection() {
    const file = $("import-collection-file").files[0];
    if (!file) {
      setCollectionFeedback("先にJSONファイルを選択してください。");
      return;
    }
    if (file.size > window.CAEventCollection.maxImportBytes) {
      setCollectionFeedback("ファイルサイズが大きすぎます。3 MB以下のJSONを選択してください。");
      return;
    }
    const mode = $("collection-import-mode").value;
    if (mode === "replace" && !window.confirm("現在のMY COLLECTIONをすべて置き換えます。事前にバックアップしましたか？")) return;
    try {
      const text = await file.text();
      const result = window.CAEventCollection.importText(text, mode);
      renderCollection();
      setCollectionFeedback(`${result.imported}件を読み込みました（無効データ ${result.skipped}件を除外）。現在 ${result.total}件です。`);
      $("import-collection-file").value = "";
      $("import-collection-button").disabled = true;
      updateFavoriteButton();
    } catch (error) {
      setCollectionFeedback(error.message || "JSONを読み込めませんでした。");
    }
  }

  function applyEventEdits() {
    if (!currentEvent) return;
    const title = $("edit-event-title").value.trim();
    if (!title) {
      showFeedback("イベント名を入力してください。");
      $("edit-event-title").focus();
      return;
    }
    currentEvent.title = title.slice(0, 180);
    currentEvent.subtitle = $("edit-event-subtitle").value.trim().slice(0, 240);
    currentEvent.tagline = $("edit-event-tagline").value.trim().slice(0, 300);
    if (!currentEvent.profile) currentEvent.profile = {};
    currentEvent.profile.date = $("edit-event-date").value.trim().slice(0, 80);
    if (!currentEvent.profile.venue) currentEvent.profile.venue = {};
    currentEvent.profile.venue.name = $("edit-event-venue").value.trim().slice(0, 120);
    currentEvent.profile.concept = $("edit-event-concept").value.trim().slice(0, 1200);
    currentEvent.profile.performers = $("edit-event-performers").value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean).slice(0, 30);
    render(currentEvent);
    $("event-edit-details").open = true;
    showFeedback("イベント情報を編集しました。保存するには「SAVE TO MY COLLECTION」を押してください。");
  }

  function regenerateProfile() {
    if (!currentEvent) return;
    currentEvent.profile = window.CAEventProfile.create(currentEvent);
    renderProfile(currentEvent);
    renderPoster(currentEvent);
    renderQuickDashboard(currentEvent);
    updateFavoriteButton();
    renderEditFields(currentEvent);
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
      updateFavoriteButton();
    }, 0);
  });

  $("imagination").addEventListener("input", updateLevel);
  $("reroll-button").addEventListener("click", generate);
  $("copy-button").addEventListener("click", copyTitle);
  $("copy-profile-button").addEventListener("click", copyProfile);
  $("reroll-profile-button").addEventListener("click", regenerateProfile);
  $("favorite-button").addEventListener("click", saveFavorite);
  $("reroll-setlist-button").addEventListener("click", regenerateSetlist);
  $("setlist-main-list").addEventListener("click", handleSetlistEdit);
  $("setlist-encore-list").addEventListener("click", handleSetlistEdit);
  $("setlist-song-picker-actions").addEventListener("click", handleSetlistPickerActions);
  document.querySelectorAll("[data-picker-section]").forEach((button) => {
    button.addEventListener("click", () => openSetlistSongPicker({ section: button.dataset.pickerSection }));
  });
  $("setlist-song-search").addEventListener("input", renderSetlistSongPicker);
  $("setlist-song-apply-button").addEventListener("click", applySetlistSongPicker);
  $("setlist-version-save-button").addEventListener("click", saveSetlistVersion);
  $("setlist-version-load-button").addEventListener("click", loadSetlistVersion);
  $("setlist-version-duplicate-button").addEventListener("click", duplicateSetlistVersion);
  $("setlist-version-compare-button").addEventListener("click", compareSetlistVersions);
  $("copy-setlist-button").addEventListener("click", copySetlist);
  $("live-script-rebuild-button").addEventListener("click", () => {
    if (!currentEvent?.setlist) { showFeedback("先にセットリストを生成してください。"); return; }
    syncLiveScriptFields(); showFeedback("進行表を最新のセットリストに合わせて更新しました。");
  });
  $("live-script-copy-button").addEventListener("click", copyLiveScript);
  LIVE_SCRIPT_FIELDS.forEach(([key]) => { $(`live-script-${key}`).addEventListener("input", syncLiveScriptFields); });
  $("live-script-start-time").addEventListener("input", syncLiveScriptFields);
  ["live-opening-film-enabled", "live-ending-film-enabled", "live-opening-film-duration", "live-ending-film-duration"].forEach((id) => {
    $(id).addEventListener("change", syncLiveScriptFields);
  });
  ["stage-pos-left", "stage-pos-center", "stage-pos-right", "stage-pos-rear-left", "stage-pos-rear-center", "stage-pos-rear-right", "stage-staff-assignments", "stage-change-notes"].forEach((id) => {
    $(id).addEventListener("input", syncLiveScriptFields);
  });
  $("visualizer-light-color").addEventListener("change", syncLiveScriptFields);
  $("visualizer-screen-text").addEventListener("input", syncLiveScriptFields);
  $("director-start-button").addEventListener("click", startDirector);
  $("director-prev-button").addEventListener("click", () => { if (directorIndex > 0) { stopDirectorTimer(); directorPlaying = false; directorIndex -= 1; applyDirectorCue(directorEntries[directorIndex]); } });
  $("director-next-button").addEventListener("click", () => { if (directorIndex < directorEntries.length - 1) { stopDirectorTimer(); directorPlaying = false; advanceDirector(); } });
  $("director-play-button").addEventListener("click", () => {
    if (directorIndex < 0) return;
    if (directorPlaying) { directorPlaying = false; stopDirectorTimer(); }
    else { directorPlaying = true; const duration = Math.max(1200, (directorEntries[directorIndex].end - directorEntries[directorIndex].start) * 1000); directorTimer = setTimeout(advanceDirector, duration); }
    setDirectorButtons();
    const status = $("director-status"); if (status) status.textContent = directorPlaying ? "SHOW RUNNING" : "SHOW PAUSED";
  });
  $("director-stop-button").addEventListener("click", () => {
    stopDirectorTimer(); directorPlaying = false; directorIndex = -1;
    const status = $("director-status"), title = $("director-current-title"), desc = $("director-current-description"), bar = $("director-progress-bar");
    if (status) status.textContent = "STANDBY"; if (title) title.textContent = "SHOW READY";
    if (desc) desc.textContent = "セットリストと演出キューを準備して、SHOW MODEを開始してください。";
    if (bar) bar.style.width = "0%";
    document.querySelectorAll(".live-script-item").forEach((item) => item.classList.remove("director-active")); setDirectorButtons();
  });
  $("song-meta-search").addEventListener("input", renderSongMetadataEditor);
  $("song-meta-artist").addEventListener("change", renderSongMetadataEditor);
  $("song-meta-list").addEventListener("change", handleSongMetadataChange);
  $("song-meta-list").addEventListener("click", handleSongMetadataChange);
  $("export-song-meta-button").addEventListener("click", exportSongMetadata);
  $("choose-song-meta-file-button").addEventListener("click", () => $("song-meta-import-file").click());
  $("song-meta-import-file").addEventListener("change", importSongMetadata);
  $("reset-song-meta-button").addEventListener("click", () => {
    const baselineCount = window.CA_EVENT_SONGS?.songs?.length || 0;
    if (!window.confirm(`手動で変更した分類を、今回の${baselineCount}曲の初期分類ベースラインに戻します。現在のカスタム分類はUNDOで1回だけ復元できます。続けますか？`)) return;
    window.CASongMetadata.resetAll();
    renderSongMetadataEditor();
    if (currentEvent) renderSetlist(currentEvent);
    $("song-meta-feedback").textContent = "全曲を分類済みの初期ベースラインへ戻しました。必要ならUNDO LAST RESETで直前のカスタム分類を復元できます。";
  });
  $("undo-song-meta-reset-button").addEventListener("click", () => {
    const restored = window.CASongMetadata.undoReset();
    renderSongMetadataEditor();
    if (currentEvent) renderSetlist(currentEvent);
    $("song-meta-feedback").textContent = restored ? `${restored}件の直前のカスタム分類を復元しました。` : "復元できるリセット履歴はありません。";
  });
  ["poster-style", "poster-palette", "poster-ratio", "poster-include-tagline", "poster-include-setlist"].forEach((id) => {
    $(id).addEventListener("change", updatePosterPreview);
  });
  $("poster-randomize-button").addEventListener("click", randomizePoster);
  $("download-poster-svg").addEventListener("click", downloadPosterSvg);
  $("download-poster-png").addEventListener("click", downloadPosterPng);
  $("download-event-logo").addEventListener("click", downloadEventLogo);
  $("download-event-ticket").addEventListener("click", downloadEventTicket);
  $("copy-poster-prompt").addEventListener("click", copyPosterPrompt);
  $("apply-event-edits-button").addEventListener("click", applyEventEdits);
  $("quick-save-button").addEventListener("click", () => $("favorite-button").click());
  $("quick-reroll-button").addEventListener("click", () => $("reroll-button").click());
  $("collection-list").addEventListener("click", handleCollectionAction);
  $("export-collection-button").addEventListener("click", exportCollection);
  $("choose-import-file-button").addEventListener("click", () => $("import-collection-file").click());
  $("import-collection-file").addEventListener("change", () => {
    $("import-collection-button").disabled = !$("import-collection-file").files.length;
    if ($("import-collection-file").files.length) setCollectionFeedback(`${$("import-collection-file").files[0].name} を選択しました。IMPORT SELECTED FILE を押してください。`);
  });
  $("import-collection-button").addEventListener("click", importCollection);
  $("clear-collection-button").addEventListener("click", () => {
    const count = window.CAEventCollection.getAll().length;
    if (!count) { setCollectionFeedback("コレクションはすでに空です。"); return; }
    if (!window.confirm(`保存済みイベント${count}件をすべて削除します。必要な場合は先にJSONバックアップを保存してください。`)) return;
    window.CAEventCollection.clear();
    renderCollection();
    updateFavoriteButton();
    setCollectionFeedback("MY COLLECTIONを空にしました。");
  });
  window.addEventListener("ca-collection-updated", () => {
    renderCollection();
    updateFavoriteButton();
  });
  updateLevel();
  renderCollection();
  renderSongMetadataEditor();
})();
