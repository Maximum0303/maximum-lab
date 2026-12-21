/*
 * C&A EVENT GENERATOR — Poster Studio v0.4.0
 * Creates original vector poster artwork from fictional event data.
 * No external images, logos, artist portraits, fonts, or APIs are required.
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const STYLE_LABELS = {
    premium: "PREMIUM / 上質・高級感",
    rock: "ROCK / 力強さ・躍動感",
    symphonic: "SYMPHONIC / 壮大・幻想的",
    retro: "RETRO / 80〜90年代風",
    minimal: "MINIMAL / 静謐・シンプル"
  };
  const PALETTES = {
    blue: { bg1: "#071525", bg2: "#173b5a", accent: "#9bd5ff", accent2: "#e4c58e", text: "#f6f4ee", muted: "#b8c8d8" },
    gold: { bg1: "#17130d", bg2: "#49371e", accent: "#e8c77e", accent2: "#fff0c5", text: "#fff9ed", muted: "#d4c3a2" },
    red: { bg1: "#120d12", bg2: "#571d26", accent: "#ff655f", accent2: "#f3c879", text: "#fff4ed", muted: "#d2b9b7" },
    violet: { bg1: "#100e28", bg2: "#3e3472", accent: "#c3b4ff", accent2: "#f3d69a", text: "#f8f4ff", muted: "#c6c0df" },
    teal: { bg1: "#092426", bg2: "#1c6866", accent: "#91e3d0", accent2: "#ffb17d", text: "#f4fff9", muted: "#b9d9d2" }
  };

  const esc = (value) => String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const safeFile = (value) => String(value || "event").normalize("NFKC").replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "event";

  function resolveStyle(event, style) {
    if (style && style !== "auto" && STYLE_LABELS[style]) return style;
    if (event.artistKey === "aska") return "symphonic";
    if (event.artistKey === "chage" || event.artistKey === "multimax") return "retro";
    if (event.artistKey === "allstars") return "premium";
    return event.style === "playful" ? "retro" : event.style === "dramatic" ? "rock" : "premium";
  }

  function resolvePalette(event, palette, style) {
    if (palette && palette !== "auto" && PALETTES[palette]) return PALETTES[palette];
    if (style === "rock") return PALETTES.red;
    if (style === "symphonic") return PALETTES.violet;
    if (style === "retro") return PALETTES.teal;
    if (style === "minimal") return PALETTES.gold;
    return PALETTES.blue;
  }

  function wrapText(text, maxChars, maxLines) {
    const value = String(text || "").trim();
    if (!value) return [""];
    const words = value.includes(" ") ? value.split(/\s+/) : Array.from(value);
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const candidate = line ? `${line}${value.includes(" ") ? " " : ""}${word}` : word;
      if (candidate.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      const kept = lines.slice(0, maxLines);
      kept[maxLines - 1] = `${kept[maxLines - 1].slice(0, Math.max(1, maxChars - 1))}…`;
      return kept;
    }
    return lines;
  }

  function textBlock(text, x, y, opts) {
    const options = opts || {};
    const lines = wrapText(text, options.maxChars || 24, options.maxLines || 2);
    const fontSize = options.fontSize || 54;
    const lineHeight = options.lineHeight || Math.round(fontSize * 1.15);
    const anchor = options.anchor || "start";
    const weight = options.weight || 700;
    const family = options.family || "Arial, 'Noto Sans JP', sans-serif";
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${options.fill || "#fff"}" font-family="${family}" font-size="${fontSize}" font-weight="${weight}" letter-spacing="${options.letterSpacing || 0}">${lines.map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${esc(line)}</tspan>`).join("")}</text>`;
  }

  function textUnits(text) {
    return Array.from(String(text || "")).reduce((sum, char) => {
      if (/\s/.test(char)) return sum + .32;
      if (/[\u3000-\u9fff\uff00-\uffef]/.test(char)) return sum + 1;
      return sum + .58;
    }, 0);
  }

  function fittedTitle(text, maxWidth, maxFont, minFont, maxChars, maxLines) {
    const lines = wrapText(text, maxChars, maxLines);
    const longest = Math.max(1, ...lines.map(textUnits));
    const fontSize = Math.max(minFont, Math.min(maxFont, maxWidth / longest * .88));
    return { lines, fontSize: Math.round(fontSize) };
  }

  function makeScene(style, c, w, h) {
    const common = `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.bg1}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="${c.accent}" stop-opacity=".32"/><stop offset="1" stop-color="${c.accent}" stop-opacity="0"/></radialGradient>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs><rect width="${w}" height="${h}" fill="url(#bg)"/>`;
    if (style === "premium") {
      return common + `<circle cx="${w * .76}" cy="${h * .30}" r="${w * .36}" fill="url(#glow)"/>
        <rect x="34" y="34" width="${w - 68}" height="${h - 68}" fill="none" stroke="${c.accent2}" stroke-opacity=".65" stroke-width="2"/>
        <rect x="54" y="54" width="${w - 108}" height="${h - 108}" fill="none" stroke="${c.accent}" stroke-opacity=".22"/>
        <circle cx="${w * .78}" cy="${h * .34}" r="${w * .24}" fill="none" stroke="${c.accent2}" stroke-opacity=".44" stroke-width="2"/>
        <circle cx="${w * .78}" cy="${h * .34}" r="${w * .18}" fill="none" stroke="${c.accent}" stroke-opacity=".25"/>
        <path d="M ${w * .05} ${h * .72} L ${w * .95} ${h * .20}" stroke="${c.accent2}" stroke-opacity=".15" stroke-width="2"/>`;
    }
    if (style === "rock") {
      return common + `<path d="M0 ${h * .08} L${w * .30} 0 L${w * .07} ${h} L0 ${h}Z" fill="${c.accent}" opacity=".13"/>
        <path d="M${w * .70} 0 L${w} 0 L${w} ${h} L${w * .47} ${h}Z" fill="#000" opacity=".22"/>
        <path d="M0 ${h * .22} L${w} ${h * .03}" stroke="${c.accent}" stroke-width="18" opacity=".72"/>
        <path d="M0 ${h * .27} L${w} ${h * .08}" stroke="#fff" stroke-width="2" opacity=".45"/>
        <path d="M0 ${h * .84} L${w} ${h * .65}" stroke="${c.accent2}" stroke-width="4" opacity=".5"/>
        <circle cx="${w * .82}" cy="${h * .32}" r="${w * .25}" fill="url(#glow)"/>`;
    }
    if (style === "symphonic") {
      let stars = "";
      for (let i = 0; i < 42; i += 1) {
        const x = ((i * 173) % 997) / 997 * w;
        const y = ((i * 293 + 71) % 991) / 991 * h;
        const r = i % 5 === 0 ? 3.2 : 1.5;
        stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${i % 3 === 0 ? c.accent2 : c.text}" opacity=".${i % 5 === 0 ? 75 : 38}"/>`;
      }
      return common + `<circle cx="${w * .72}" cy="${h * .26}" r="${w * .42}" fill="url(#glow)"/>
        <circle cx="${w * .72}" cy="${h * .27}" r="${w * .24}" fill="none" stroke="${c.accent2}" stroke-opacity=".58" stroke-width="2"/>
        <ellipse cx="${w * .72}" cy="${h * .27}" rx="${w * .34}" ry="${h * .12}" fill="none" stroke="${c.accent}" stroke-opacity=".42" stroke-width="2" transform="rotate(-28 ${w * .72} ${h * .27})"/>
        <ellipse cx="${w * .72}" cy="${h * .27}" rx="${w * .34}" ry="${h * .12}" fill="none" stroke="${c.accent2}" stroke-opacity=".28" stroke-width="2" transform="rotate(35 ${w * .72} ${h * .27})"/>${stars}`;
    }
    if (style === "retro") {
      const sunY = h * .35;
      let sunLines = "";
      for (let i = 0; i < 8; i += 1) {
        const y = sunY + 20 + i * 22;
        sunLines += `<rect x="${w * .53}" y="${y}" width="${w * .39}" height="${i % 2 ? 7 : 4}" fill="${c.bg1}" opacity=".65"/>`;
      }
      let grid = "";
      for (let i = -5; i <= 5; i += 1) grid += `<path d="M ${w * .72 + i * w * .09} ${h * .72} L ${w * .72 + i * w * .20} ${h}" stroke="${c.accent2}" stroke-opacity=".32"/>`;
      for (let i = 0; i < 6; i += 1) grid += `<path d="M ${w * .18} ${h * (.76 + i * .045)} Q ${w * .72} ${h * (.74 + i * .045)} ${w * .98} ${h * (.76 + i * .045)}" stroke="${c.accent2}" stroke-opacity=".32"/>`;
      return common + `<circle cx="${w * .72}" cy="${sunY}" r="${w * .23}" fill="${c.accent}" opacity=".85"/>${sunLines}<path d="M0 ${h * .72} H${w}" stroke="${c.accent2}" stroke-width="3" opacity=".7"/>${grid}`;
    }
    return common + `<rect x="${w * .07}" y="${h * .07}" width="${w * .86}" height="${h * .86}" fill="none" stroke="${c.accent2}" stroke-opacity=".55" stroke-width="2"/>
      <path d="M${w * .08} ${h * .78} L${w * .92} ${h * .22}" stroke="${c.accent}" stroke-opacity=".2" stroke-width="2"/>`;
  }

  function dimensions(ratio) {
    if (ratio === "square") return { width: 1400, height: 1400, label: "1400 × 1400" };
    if (ratio === "landscape") return { width: 1920, height: 1080, label: "1920 × 1080" };
    return { width: 1200, height: 1600, label: "1200 × 1600" };
  }

  function render(event, options) {
    if (!event) throw new Error("イベントを先に生成してください。");
    const opts = options || {};
    const style = resolveStyle(event, opts.style || "auto");
    const c = resolvePalette(event, opts.palette || "auto", style);
    const size = dimensions(opts.ratio || "portrait");
    const w = size.width;
    const h = size.height;
    const profile = event.profile || {};
    const venue = profile.venue || {};
    const isLandscape = opts.ratio === "landscape";
    const isSquare = opts.ratio === "square";
    const left = isLandscape ? 110 : 100;
    const right = w - left;
    const centerX = w / 2;
    const titleY = isLandscape ? 390 : isSquare ? 570 : 650;
    const titleMaxChars = isLandscape ? 15 : 14;
    const titleLines = wrapText(event.title || "DREAM EVENT", titleMaxChars, 3);
    const titleAvailableWidth = isLandscape ? w * .52 : w * .88;
    const longestTitleUnits = Math.max(1, ...titleLines.map((line) => Array.from(line).reduce((sum, char) => {
      if (/\s/.test(char)) return sum + .28;
      if (/[\u3000-\u9fff\uff00-\uffef]/.test(char)) return sum + 1;
      return sum + .58;
    }, 0)));
    const titleMaxSize = isLandscape ? 76 : isSquare ? 80 : 88;
    const titleSize = Math.max(42, Math.min(titleMaxSize, titleAvailableWidth / longestTitleUnits * .90));
    const titleSvg = `<text x="${isLandscape ? left : centerX}" y="${titleY}" text-anchor="${isLandscape ? "start" : "middle"}" fill="${c.text}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="${titleSize.toFixed(1)}" font-weight="800" letter-spacing="-1">${titleLines.map((line, i) => `<tspan x="${isLandscape ? left : centerX}" dy="${i ? titleSize * 1.05 : 0}">${esc(line)}</tspan>`).join("")}</text>`;
    const artistY = isLandscape ? 175 : 170;
    const typeY = isLandscape ? 245 : 250;
    const subtitleY = titleY + titleSize * titleLines.length + 40;
    const taglineY = subtitleY + 66;
    const dateY = isLandscape ? 820 : h - (opts.includeSetlist ? 410 : 285);
    const date = profile.date || "DATE TO BE ANNOUNCED";
    const place = [venue.name, venue.prefecture, venue.city].filter(Boolean).join(" / ") || "VENUE TO BE ANNOUNCED";
    const tagline = opts.includeTagline === false ? "" : textBlock(event.tagline || event.subtitle || "音楽がつなぐ、特別な一夜。", isLandscape ? left : centerX, taglineY, { anchor: isLandscape ? "start" : "middle", fontSize: isLandscape ? 29 : 31, maxChars: isLandscape ? 42 : 32, maxLines: 2, fill: c.muted, weight: 500, lineHeight: 40 });
    const subtitle = textBlock(event.subtitle || "夢のステージへ。", isLandscape ? left : centerX, subtitleY, { anchor: isLandscape ? "start" : "middle", fontSize: isLandscape ? 37 : 39, maxChars: isLandscape ? 34 : 25, maxLines: 2, fill: c.accent2, weight: 500, lineHeight: 48 });
    const setlist = event.setlist;
    const showSetlist = opts.includeSetlist !== false && setlist && setlist.mainSet && setlist.mainSet.length;
    let setlistSvg = "";
    if (showSetlist) {
      const items = [...setlist.mainSet, ...(setlist.encore || [])].slice(0, 5);
      const setY = isLandscape ? 410 : h - 325;
      const setX = isLandscape ? Math.round(w * .61) : left;
      const itemsToShow = isLandscape ? items.slice(0, 4) : items;
      setlistSvg = `<g opacity=".92"><text x="${setX}" y="${setY}" fill="${c.accent2}" font-family="Arial, sans-serif" font-size="17" letter-spacing="5">SETLIST PREVIEW</text>
        ${itemsToShow.map((song, i) => `<text x="${setX}" y="${setY + 43 + i * 35}" fill="${c.text}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="24"><tspan fill="${c.accent}" font-family="monospace">${String(i + 1).padStart(2, "0")}</tspan><tspan dx="18">${esc(song.title)}</tspan></text>`).join("")}</g>`;
    }
    const venueY = showSetlist ? h - 88 : h - 112;
    const dateBlock = `<g text-anchor="${isLandscape ? "start" : "middle"}">
      <text x="${isLandscape ? left : centerX}" y="${dateY}" fill="${c.accent2}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="${isLandscape ? 44 : 50}" font-weight="700">${esc(date)}</text>
      <text x="${isLandscape ? left : centerX}" y="${venueY}" fill="${c.text}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="${isLandscape ? 24 : 27}">${esc(place.slice(0, 72))}</text>
    </g>`;
    const topLabel = `<text x="${isLandscape ? left : centerX}" y="${artistY}" text-anchor="${isLandscape ? "start" : "middle"}" fill="${c.text}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="${isLandscape ? 29 : 32}" font-weight="700" letter-spacing="4">${esc(event.artistLabel || "C&A PROJECT").toUpperCase()}</text>
      <text x="${isLandscape ? left : centerX}" y="${typeY}" text-anchor="${isLandscape ? "start" : "middle"}" fill="${c.accent}" font-family="monospace" font-size="18" letter-spacing="7">${esc(event.eventTypeLabel || "SPECIAL LIVE").toUpperCase()}  /  FICTIONAL EVENT</text>`;
    const footer = `<text x="${isLandscape ? w - 100 : centerX}" y="${h - 42}" text-anchor="${isLandscape ? "end" : "middle"}" fill="${c.muted}" font-family="monospace" font-size="15" letter-spacing="4" opacity=".8">MAXIMUM LAB  ·  C&amp;A EVENT GENERATOR</text>`;
    const mark = style === "minimal" ? "✳" : "CA";
    const accentMark = `<text x="${isLandscape ? w - 155 : centerX}" y="${isLandscape ? 205 : 430}" text-anchor="middle" fill="${c.accent}" fill-opacity=".12" font-family="Georgia, serif" font-size="${isLandscape ? 210 : 270}" font-weight="700">${mark}</text>`;

    return `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="poster-title poster-desc">
      <title id="poster-title">${esc(event.title || "C&A EVENT")}</title><desc id="poster-desc">${esc(event.artistLabel || "C&A")}の架空イベントポスター。${esc(date)} ${esc(place)}</desc>
      ${makeScene(style, c, w, h)}${accentMark}${topLabel}${titleSvg}${subtitle}${tagline}${showSetlist ? setlistSvg : ""}${dateBlock}${footer}
    </svg>`;
  }

  function renderLogo(event, options) {
    if (!event) throw new Error("イベントを先に生成してください。");
    const opts = options || {};
    const style = resolveStyle(event, opts.style || "auto");
    const c = resolvePalette(event, opts.palette || "auto", style);
    const w = 1600;
    const h = 620;
    const bg = style === "minimal" ? "#0b111c" : c.bg1;
    const fitted = fittedTitle(event.title || "DREAM EVENT", 1440, 112, 42, 18, 2);
    const titleLines = fitted.lines;
    const titleSize = fitted.fontSize;
    const titleY = titleLines.length > 1 ? 270 : 340;
    return `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs><linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" rx="12" fill="url(#logoBg)"/>
      <rect x="28" y="28" width="${w - 56}" height="${h - 56}" fill="none" stroke="${c.accent2}" stroke-opacity=".6" stroke-width="2"/>
      <text x="800" y="150" text-anchor="middle" fill="${c.accent}" font-family="Arial, sans-serif" font-size="26" letter-spacing="8">${esc(event.artistLabel || "C&A PROJECT").toUpperCase()}</text>
      <text x="800" y="${titleY}" text-anchor="middle" fill="${c.text}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="${titleSize}" font-weight="800">${titleLines.map((line, i) => `<tspan x="800" dy="${i ? titleSize * 1.08 : 0}">${esc(line)}</tspan>`).join("")}</text>
      <text x="800" y="520" text-anchor="middle" fill="${c.accent2}" font-family="Arial, 'Noto Sans JP', sans-serif" font-size="30">${esc(event.subtitle || event.tagline || "夢のステージへ")}</text>
    </svg>`;
  }


  function renderTicket(event, options) {
    if (!event) throw new Error("イベントを先に生成してください。");
    const opts = options || {};
    const style = resolveStyle(event, opts.style || "auto");
    const c = resolvePalette(event, opts.palette || "auto", style);
    const w = 1800, h = 760;
    const profile = event.profile || {};
    const venue = profile.venue || {};
    const date = profile.date || "DATE TO BE ANNOUNCED";
    const place = [venue.name, venue.city, venue.prefecture].filter(Boolean).join(" / ") || "VENUE TO BE ANNOUNCED";
    const fitted = fittedTitle(event.title || "DREAM EVENT", 1120, 76, 42, 14, 2);
    const titleSize = fitted.fontSize;
    const titleSvg = `<text x="90" y="${fitted.lines.length > 1 ? 235 : 275}" fill="${c.text}" font-family="Arial,'Noto Sans JP',sans-serif" font-size="${titleSize}" font-weight="800">${fitted.lines.map((line, index) => `<tspan x="90" dy="${index ? titleSize * 1.12 : 0}">${esc(line)}</tspan>`).join("")}</text>`;
    const artist = esc(event.artistLabel || "C&A PROJECT").toUpperCase();
    const subtitle = esc(event.subtitle || event.tagline || "SPECIAL LIVE EXPERIENCE");
    const ticketNo = `ML-${String((event.title || "LIVE").length * 137).padStart(5, "0")}`;
    return `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="架空イベントのチケット風デザイン">
      <defs><linearGradient id="ticketBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c.bg1}"/><stop offset="1" stop-color="${c.bg2}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" rx="30" fill="url(#ticketBg)"/><rect x="22" y="22" width="${w-44}" height="${h-44}" rx="22" fill="none" stroke="${c.accent2}" stroke-width="3" stroke-opacity=".7"/>
      <path d="M1320 22 V738" stroke="${c.accent2}" stroke-width="3" stroke-dasharray="12 12" opacity=".7"/>
      <circle cx="1320" cy="22" r="28" fill="#07111c"/><circle cx="1320" cy="738" r="28" fill="#07111c"/>
      <text x="90" y="120" fill="${c.accent}" font-family="Arial,sans-serif" font-size="30" letter-spacing="9">${artist}</text>
      ${titleSvg}
      <text x="94" y="${fitted.lines.length > 1 ? 385 : 350}" fill="${c.accent2}" font-family="Arial,'Noto Sans JP',sans-serif" font-size="34">${subtitle}</text>
      <text x="94" y="${fitted.lines.length > 1 ? 500 : 485}" fill="${c.text}" font-family="Arial,'Noto Sans JP',sans-serif" font-size="42" font-weight="700">${esc(date)}</text>
      <text x="94" y="555" fill="${c.muted}" font-family="Arial,'Noto Sans JP',sans-serif" font-size="27">${esc(place.slice(0,70))}</text>
      <text x="94" y="660" fill="${c.accent}" font-family="monospace" font-size="20" letter-spacing="5">MAXIMUM LAB  /  FICTIONAL TICKET</text>
      <text x="1400" y="150" fill="${c.accent}" font-family="monospace" font-size="22" letter-spacing="4">ADMIT ONE</text>
      <text x="1400" y="270" fill="${c.text}" font-family="Arial,sans-serif" font-size="56" font-weight="800">LIVE</text>
      <text x="1400" y="340" fill="${c.accent2}" font-family="monospace" font-size="22">${ticketNo}</text>
      <g transform="translate(1400 405)" fill="${c.text}" opacity=".9">${Array.from({length:34},(_,i)=>`<rect x="${i*8}" y="0" width="${i%4===0?5:3}" height="${100-(i%5)*8}"/>`).join("")}</g>
      <text x="1400" y="560" fill="${c.muted}" font-family="monospace" font-size="17" letter-spacing="3">SAMPLE / NOT VALID</text>
    </svg>`;
  }

  function buildPrompt(event, options) {
    const opts = options || {};
    const style = resolveStyle(event, opts.style || "auto");
    const labels = {
      premium: "premium minimalist concert poster, deep navy and antique gold, elegant fine lines, refined editorial typography",
      rock: "bold Japanese rock concert poster, black and vivid crimson, diagonal graphic shapes, high-energy stage-light atmosphere",
      symphonic: "cinematic symphonic concert poster, midnight violet, celestial orbital lines, luminous stars, orchestral grandeur",
      retro: "retro 1980s-1990s Japanese music event poster, teal and coral palette, sunset disc, geometric grid, nostalgic synth-pop mood",
      minimal: "minimal contemporary music poster, restrained composition, generous negative space, elegant typography and geometric linework"
    };
    const ratio = opts.ratio === "landscape" ? "16:9 landscape" : opts.ratio === "square" ? "1:1 square" : "3:4 vertical";
    const details = [event.artistLabel, event.eventTypeLabel, event.title, event.subtitle, event.tagline].filter(Boolean).join(" / ");
    return `Create an original ${ratio} fictional music event poster. Visual direction: ${labels[style]}. Event text to typeset exactly and legibly: ${details}. Do not use real artist photographs, recognizable likenesses, copyrighted official logos, album covers, or existing poster layouts. Use original abstract stage-light and music-inspired imagery. The event is fictional and should be clearly marked FICTIONAL EVENT. Keep the composition polished, professional, and suitable for a fan-made concept poster. Do not invent additional performer names or factual event claims.`;
  }

  function downloadSvg(svg, filename) {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, filename);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function downloadPng(svg, filename, width, height) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvasを利用できません。");
          context.drawImage(image, 0, 0, width, height);
          canvas.toBlob((pngBlob) => {
            URL.revokeObjectURL(url);
            if (!pngBlob) return reject(new Error("PNG画像を作成できませんでした。"));
            downloadBlob(pngBlob, filename);
            resolve();
          }, "image/png");
        } catch (error) {
          URL.revokeObjectURL(url);
          reject(error);
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("ポスター画像の読み込みに失敗しました。SVG形式で保存してください。"));
      };
      image.src = url;
    });
  }

  function getDimensions(ratio) { return dimensions(ratio); }
  function getResolvedStyle(event, style) { return resolveStyle(event, style); }

  window.CAPosterStudio = {
    render,
    renderLogo,
    renderTicket,
    buildPrompt,
    downloadSvg,
    downloadPng,
    getDimensions,
    getResolvedStyle,
    styleLabels: STYLE_LABELS
  };
})();
