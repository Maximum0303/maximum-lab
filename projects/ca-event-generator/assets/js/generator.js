(function () {
  "use strict";

  const catalog = window.CA_EVENT_CATALOG;
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const artistNames = {
    all: ["ca", "chage", "aska", "multimax", "allstars"],
    allstars: ["allstars"],
    ca: ["ca"], chage: ["chage"], aska: ["aska"], multimax: ["multimax"]
  };

  const levelCopy = {
    1: "超リアル", 2: "かなり現実的", 3: "ちょっと夢がある", 4: "かなり大胆", 5: "夢の限界突破"
  };

  function chooseArtist(value) {
    const key = value === "all" ? pick(artistNames.all) : value;
    return { key, data: catalog.artists[key] || catalog.artists.ca };
  }

  function chooseEventType(value, level) {
    if (value !== "all") return value;
    const choices = level >= 4
      ? ["live", "tour", "festival", "anniversary", "special", "fan"]
      : ["live", "tour", "live", "festival", "anniversary", "special"];
    return pick(choices);
  }

  function chooseStyle(value) {
    if (value !== "mix") return value;
    const n = Math.random();
    return n < 0.6 ? "official" : n < 0.85 ? "dramatic" : "playful";
  }

  function chooseTheme(value, artistKey) {
    if (value !== "random") return catalog.themes[value] || null;
    const candidates = Object.values(catalog.themes).filter((theme) => theme.artist.includes(artistKey) || theme.artist.length > 3);
    return Math.random() < 0.42 ? pick(candidates) : null;
  }

  function chooseLanguage(value) {
    if (value !== "mix") return value;
    return pick(["en", "en", "hybrid", "ja"]);
  }

  function buildEnglishTitle(style, theme, eventType, level, customKeyword) {
    if (theme && Math.random() < 0.76) {
      const seed = pick(theme.english);
      const suffix = catalog.eventTypes[eventType].suffixEn;
      const formats = [seed, `${seed}: ${pick(catalog.words[style].enTail)}`, `${seed} — ${suffix}`];
      return pick(formats);
    }
    const words = catalog.words[style];
    const lead = pick(words.enLead);
    const tail = pick(words.enTail);
    const core = `${lead} ${tail}`;
    const suffix = catalog.eventTypes[eventType].suffixEn;
    const addSuffix = ["festival", "tour", "live", "anniversary"].includes(eventType);
    let title = addSuffix && Math.random() > 0.36 ? `${core} ${suffix}` : core;
    if (customKeyword) title = Math.random() > 0.45 ? `${customKeyword.toUpperCase()} : ${title}` : `${title} / ${customKeyword.toUpperCase()}`;
    if (level === 5 && Math.random() > 0.45) title = `${pick(["THE ULTIMATE", "ONE UNIVERSE", "BEYOND FOREVER"])} — ${title}`;
    return title;
  }

  function buildJapaneseTitle(style, theme, eventType, customKeyword) {
    const words = catalog.words[style];
    let title;
    if (theme && Math.random() < 0.78) title = pick(theme.japanese);
    else title = `${pick(words.jaLead)}${pick(words.jaTail)}`;
    if (customKeyword) title = `${customKeyword} — ${title}`;
    return `${title} ${catalog.eventTypes[eventType].suffixJa}`;
  }

  function buildSubtitle(language, theme) {
    const en = ["A JOURNEY THROUGH TIME AND SOUND", "ONE NIGHT. COUNTLESS MEMORIES.", "THE MUSIC NEVER ENDS.", "A NEW CHAPTER BEGINS.", "TOGETHER, BEYOND THE HORIZON."];
    const ja = ["時を越えて、まだ見ぬ未来へ。", "あの日の歌と、これからの物語。", "音楽がつなぐ、かけがえのない時間。", "忘れられない声が、ここにある。", "新しいページを、ともに。"];
    if (language === "ja") return pick(ja);
    if (language === "en") return pick(en);
    return pick([...ja, ...en]);
  }

  function buildTitle(language, style, theme, eventType, level, customKeyword) {
    if (language === "ja") return buildJapaneseTitle(style, theme, eventType, customKeyword);
    if (language === "en") return buildEnglishTitle(style, theme, eventType, level, customKeyword);
    if (language === "hybrid") {
      const english = buildEnglishTitle(style, theme, eventType, level, customKeyword);
      const japanese = theme ? pick(theme.japanese) : pick(catalog.words[style].jaTail);
      return { title: english, subtitle: japanese };
    }
    return buildEnglishTitle(style, theme, eventType, level, customKeyword);
  }

  function create(options, previousTitles = []) {
    const level = Number(options.imagination || 3);
    const artist = chooseArtist(options.artist || "all");
    const eventType = chooseEventType(options.eventType || "all", level);
    const style = chooseStyle(options.style || "mix");
    const language = chooseLanguage(options.language || "mix");
    const theme = chooseTheme(options.theme || "random", artist.key);
    const customKeyword = (options.customKeyword || "").trim().slice(0, 30);

    let scale = options.scale || "all";
    if (scale === "all") {
      const possible = eventType === "festival"
        ? ["outdoor", "outdoor", "arena"]
        : level >= 4 ? ["hall", "arena", "dome", "outdoor", "small"] : ["hall", "arena", "hall", "dome", "small"];
      scale = pick(possible);
    }

    let built = buildTitle(language, style, theme, eventType, level, customKeyword);
    let title = typeof built === "string" ? built : built.title;
    let subtitle = typeof built === "string" ? buildSubtitle(language, theme) : built.subtitle;

    let attempts = 0;
    while (previousTitles.includes(title) && attempts < 8) {
      built = buildTitle(language, style, theme, eventType, level, customKeyword);
      title = typeof built === "string" ? built : built.title;
      subtitle = typeof built === "string" ? buildSubtitle(language, theme) : built.subtitle;
      attempts += 1;
    }

    const artistLabel = artist.key === "allstars" ? "C&A ALL STARS" : artist.data.label;
    const tagline = pick(catalog.taglines[style]);
    const themeLabel = customKeyword ? `KEYWORD: ${customKeyword}` : theme ? theme.label : "ORIGINAL CONCEPT";

    return {
      id: `event-${Date.now()}-${randomInt(1000, 9999)}`,
      title,
      subtitle,
      artistKey: artist.key,
      artistLabel,
      eventType,
      eventTypeLabel: catalog.eventTypes[eventType].label,
      style,
      styleLabel: style.toUpperCase(),
      language,
      scale,
      scaleLabel: catalog.scales[scale].label,
      scaleJa: catalog.scales[scale].japanese,
      theme: theme ? theme.label : "ORIGINAL CONCEPT",
      themeLabel,
      tagline,
      imagination: level,
      imaginationLabel: levelCopy[level],
      customKeyword,
      fictional: true,
      createdAt: new Date().toISOString()
    };
  }

  window.CAEventGenerator = { create, levelCopy };
})();
