/*
 * C&A EVENT GENERATOR — Event profile generator (v0.2.0)
 * All profiles are fictional concepts. No real performance is implied.
 */
(function () {
  "use strict";

  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const venues = {
    small: [
      { city: "札幌市", prefecture: "北海道", name: "Zepp Sapporo" },
      { city: "東京", prefecture: "東京都", name: "Zepp Haneda" },
      { city: "名古屋市", prefecture: "愛知県", name: "Zepp Nagoya" },
      { city: "大阪市", prefecture: "大阪府", name: "Zepp Namba" },
      { city: "福岡市", prefecture: "福岡県", name: "Zepp Fukuoka" },
      { city: "函館市", prefecture: "北海道", name: "函館市内ライブハウス（架空会場設定）" }
    ],
    hall: [
      { city: "函館市", prefecture: "北海道", name: "函館サーモン・まるなまホール（函館市民会館）" },
      { city: "札幌市", prefecture: "北海道", name: "札幌文化芸術劇場 hitaru" },
      { city: "東京", prefecture: "東京都", name: "東京国際フォーラム ホールA" },
      { city: "大阪市", prefecture: "大阪府", name: "フェスティバルホール" },
      { city: "福岡市", prefecture: "福岡県", name: "福岡サンパレス" },
      { city: "仙台市", prefecture: "宮城県", name: "仙台市内コンサートホール（架空会場設定）" }
    ],
    arena: [
      { city: "札幌市", prefecture: "北海道", name: "北海きたえーる" },
      { city: "さいたま市", prefecture: "埼玉県", name: "さいたまスーパーアリーナ" },
      { city: "横浜市", prefecture: "神奈川県", name: "横浜アリーナ" },
      { city: "大阪市", prefecture: "大阪府", name: "大阪城ホール" },
      { city: "福岡市", prefecture: "福岡県", name: "マリンメッセ福岡" },
      { city: "名古屋市", prefecture: "愛知県", name: "IGアリーナ" }
    ],
    dome: [
      { city: "東京", prefecture: "東京都", name: "東京ドーム" },
      { city: "大阪市", prefecture: "大阪府", name: "京セラドーム大阪" },
      { city: "名古屋市", prefecture: "愛知県", name: "バンテリンドーム ナゴヤ" },
      { city: "福岡市", prefecture: "福岡県", name: "みずほPayPayドーム福岡" },
      { city: "札幌市", prefecture: "北海道", name: "大和ハウス プレミストドーム" }
    ],
    outdoor: [
      { city: "函館市", prefecture: "北海道", name: "緑の島 特設ステージ" },
      { city: "札幌市", prefecture: "北海道", name: "札幌芸術の森 野外ステージ" },
      { city: "ひたちなか市", prefecture: "茨城県", name: "国営ひたち海浜公園 特設会場" },
      { city: "富士吉田市", prefecture: "山梨県", name: "富士急ハイランド コニファーフォレスト" },
      { city: "吹田市", prefecture: "大阪府", name: "万博記念公園 特設会場" }
    ]
  };

  const artistProfiles = {
    ca: {
      performers: ["CHAGE and ASKA"],
      concept: [
        "ふたりが歩んできた音楽の軌跡をたどりながら、時代を越えて愛される楽曲と新しいステージ演出を織り交ぜる特別公演。",
        "ふたつの声が生み出すハーモニーを中心に、代表曲から多彩なナンバーまでを一夜の物語として構成するライブ企画。"
      ]
    },
    chage: {
      performers: ["CHAGE", "CHAGE & SPECIAL BAND"],
      concept: [
        "CHAGEの自由な音楽性と遊び心を軸に、バンドサウンドや多彩なコラボレーションを楽しむライブ企画。",
        "軽快なナンバーから心に響く楽曲まで、CHAGEならではのステージングを存分に味わう特別な夜。"
      ]
    },
    aska: {
      performers: ["ASKA", "ASKA & SPECIAL BAND"],
      concept: [
        "ASKAの歌声と楽曲世界を中心に、壮大なアレンジと繊細な表現を織り交ぜて届けるコンサート企画。",
        "時代を越えて歌い継がれる楽曲と、現在進行形の音楽表現が交差するステージを目指す。"
      ]
    },
    multimax: {
      performers: ["MULTI MAX"],
      concept: [
        "ロック、ポップ、ファンクのエッセンスを自由にミックス。MULTI MAXの躍動感とセッション感を前面に出したライブ企画。",
        "ジャンルの枠を飛び越えるサウンドと、メンバーの個性がぶつかり合うエネルギッシュなステージを構想。"
      ]
    },
    allstars: {
      performers: ["CHAGE and ASKA", "CHAGE", "ASKA", "MULTI MAX（スペシャルセッション枠）"],
      concept: [
        "CHAGE and ASKA、CHAGE、ASKA、それぞれの音楽活動の魅力をひとつのステージに集める、夢の合同イベント構想。",
        "異なる時代やプロジェクトの音楽が交差する、ファンの想像から生まれたオールスター企画。"
      ]
    }
  };

  const conceptAdditions = {
    live: ["演奏と映像演出が呼応する、濃密なワンナイト構成。", "ライブならではの一体感を大切にした構成。"],
    tour: ["各地の会場ごとに表情を変えながら、共通のテーマで全国を巡るツアー。", "都市ごとに異なる熱気をつなぎ、一本の物語として完成させる全国ツアー。"],
    festival: ["複数のステージやスペシャルセッションを通して、一日中音楽に浸れるフェスティバル。", "ジャンルや世代を越えた音楽の楽しさを共有するフェス形式の企画。"],
    anniversary: ["節目の年を祝い、これまでの歩みとこれからの可能性を見つめる記念企画。", "長く応援してきたファンへの感謝を込めた、アニバーサリー・プロジェクト。"],
    special: ["通常の公演とは異なる演出や構成を取り入れた、一度きりの特別企画。", "テーマ性を重視し、音楽・映像・舞台美術を融合させる実験的なステージ。"],
    fan: ["トークやリクエスト企画など、ファンとの距離の近さを大切にしたイベント。", "音楽にまつわるエピソードや交流を楽しむ、ファン参加型の特別な時間。"]
  };

  const ticketRanges = {
    small: { base: [7800, 9800], premium: [11000, 13000], note: "オールスタンディングまたは整理番号付き" },
    hall: { base: [8500, 11500], premium: [13000, 15000], note: "全席指定を基本とする想定" },
    arena: { base: [10500, 13500], premium: [16500, 19000], note: "指定席・ステージ近接席を想定" },
    dome: { base: [12000, 15000], premium: [19000, 22000], note: "指定席・プレミアム席を想定" },
    outdoor: { base: [11000, 14500], premium: [17000, 20000], note: "1日券・前方エリア券を想定" }
  };

  const pad = (number) => String(number).padStart(2, "0");
  const formatDate = (date) => `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${"日月火水木金土"[date.getDay()]}）`;
  const formatShortDate = (date) => `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  const addDays = (date, days) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
  };

  function nextEventDate(minDays, maxDays) {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    let date = addDays(today, randomInt(minDays, maxDays));
    // Prefer Friday or Saturday for concert dates.
    const wantedDay = pick([5, 6]);
    date = addDays(date, (wantedDay - date.getDay() + 7) % 7);
    return date;
  }

  function getTimePlan(eventType) {
    if (eventType === "festival") return { doors: "10:00", start: "11:30", end: "19:30", duration: "約8時間（途中休憩を含む）" };
    if (eventType === "fan") return { doors: "14:00", start: "15:00", end: "17:00", duration: "約120分" };
    const startHour = pick([17, 18, 18, 19]);
    const doorsHour = Math.max(14, startHour - 2);
    const duration = eventType === "special" || eventType === "anniversary" ? pick([150, 160, 170, 180]) : pick([130, 140, 150, 160]);
    const endMinutes = startHour * 60 + duration;
    return {
      doors: `${pad(doorsHour)}:00`,
      start: `${pad(startHour)}:00`,
      end: `${pad(Math.floor(endMinutes / 60) % 24)}:${pad(endMinutes % 60)}`,
      duration: `約${duration}分`
    };
  }

  function createTourStops(scale, startDate, timePlan) {
    const pool = shuffle(venues[scale] || venues.hall);
    const count = Math.min(4, pool.length);
    const interval = randomInt(5, 8);
    return pool.slice(0, count).map((venue, index) => {
      const date = addDays(startDate, index * interval);
      return {
        ...venue,
        date: formatDate(date),
        dateShort: formatShortDate(date),
        doors: timePlan.doors,
        start: timePlan.start,
        end: timePlan.end
      };
    });
  }

  function buildProgram(eventType, timePlan) {
    if (eventType === "festival") {
      return [
        { time: "10:00", label: "GATES OPEN", description: "入場・会場オープン" },
        { time: "11:30", label: "OPENING PROGRAM", description: "オープニング・アクト" },
        { time: "13:00", label: "SPECIAL STAGES", description: "各ステージ・コラボレーション" },
        { time: "17:00", label: "HEADLINER STAGE", description: "メインアーティスト公演" },
        { time: "19:30", label: "CLOSE", description: "終演予定" }
      ];
    }
    if (eventType === "fan") {
      return [
        { time: timePlan.doors, label: "OPEN", description: "開場" },
        { time: timePlan.start, label: "TALK & SPECIAL CONTENTS", description: "トーク・企画コーナー" },
        { time: "16:00", label: "MUSIC SESSION", description: "ミニライブ・リクエスト企画" },
        { time: timePlan.end, label: "CLOSE", description: "終演予定" }
      ];
    }
    const startHour = Number(timePlan.start.slice(0, 2));
    const endHour = Number(timePlan.end.slice(0, 2));
    const mid = `${pad((startHour + 1) % 24)}:00`;
    return [
      { time: timePlan.doors, label: "DOORS OPEN", description: "開場・入場開始" },
      { time: timePlan.start, label: "OPENING", description: "オープニング演出" },
      { time: mid, label: "MAIN PROGRAM", description: "メインステージ" },
      { time: `${pad((endHour + 23) % 24)}:30`, label: "ENCORE", description: "アンコール（予定）" },
      { time: timePlan.end, label: "SHOW END", description: "終演予定" }
    ];
  }

  function randomPrice(range) {
    const min = Math.ceil(range[0] / 500);
    const max = Math.floor(range[1] / 500);
    return randomInt(min, max) * 500;
  }

  function create(event) {
    const artist = artistProfiles[event.artistKey] || artistProfiles.ca;
    const scale = venues[event.scale] ? event.scale : "hall";
    const timePlan = getTimePlan(event.eventType);
    const startDate = nextEventDate(120, 650);
    const tourStops = event.eventType === "tour" ? createTourStops(scale, startDate, timePlan) : [];
    const venue = tourStops.length ? tourStops[0] : pick(venues[scale]);
    const ticket = ticketRanges[scale];
    const basePrice = randomPrice(ticket.base);
    const premiumPrice = randomPrice([Math.max(ticket.premium[0], basePrice + 2000), ticket.premium[1]]);
    const concept = `${pick(artist.concept)} ${pick(conceptAdditions[event.eventType] || conceptAdditions.live)}`;
    const program = buildProgram(event.eventType, timePlan);
    const performers = [...artist.performers];
    if (event.eventType === "festival" && event.artistKey !== "allstars") {
      performers.push("SPECIAL GUEST SESSION（出演者未定・架空設定）");
    }
    if (event.imagination >= 4 && event.artistKey === "allstars") {
      performers.push("ALL CAST FINALE");
    }

    return {
      generatedAt: new Date().toISOString(),
      date: formatDate(startDate),
      dateShort: formatShortDate(startDate),
      venue,
      timePlan,
      duration: timePlan.duration,
      concept,
      performers,
      ticket: {
        standard: basePrice,
        premium: premiumPrice,
        note: ticket.note,
        festival: event.eventType === "festival"
      },
      program,
      tourStops,
      eventFormat: event.eventType === "tour" ? "全国ツアー（全4公演の架空設定）" : event.eventType === "festival" ? "1日開催フェスティバル" : "単独公演・特別イベント",
      status: "架空のイベント企画",
      planningNote: "開催日・会場・出演者・料金・進行はすべて本アプリが作成した架空の設定です。実際の開催・出演・販売情報ではありません。"
    };
  }

  function formatYen(value) {
    return `¥${Number(value).toLocaleString("ja-JP")}（税込想定）`;
  }

  window.CAEventProfile = { create, formatYen };
})();
