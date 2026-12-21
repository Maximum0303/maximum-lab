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
      { city: "函館市", prefecture: "北海道", name: "函館 club COCOA" },
      { city: "仙台市", prefecture: "宮城県", name: "仙台 darwin" },
      { city: "東京都", prefecture: "東京都", name: "Zepp Haneda" },
      { city: "東京都", prefecture: "東京都", name: "Zepp DiverCity" },
      { city: "東京都", prefecture: "東京都", name: "LIQUIDROOM" },
      { city: "横浜市", prefecture: "神奈川県", name: "KT Zepp Yokohama" },
      { city: "新潟市", prefecture: "新潟県", name: "新潟LOTS" },
      { city: "金沢市", prefecture: "石川県", name: "EIGHT HALL" },
      { city: "名古屋市", prefecture: "愛知県", name: "Zepp Nagoya" },
      { city: "大阪市", prefecture: "大阪府", name: "Zepp Namba" },
      { city: "大阪市", prefecture: "大阪府", name: "なんばHatch" },
      { city: "広島市", prefecture: "広島県", name: "広島 CLUB QUATTRO" },
      { city: "高松市", prefecture: "香川県", name: "高松 festhalle" },
      { city: "福岡市", prefecture: "福岡県", name: "Zepp Fukuoka" },
      { city: "熊本市", prefecture: "熊本県", name: "熊本 B.9 V1" },
      { city: "那覇市", prefecture: "沖縄県", name: "桜坂セントラル" }
    ],
    hall: [
      { city: "函館市", prefecture: "北海道", name: "函館市民会館 大ホール" },
      { city: "札幌市", prefecture: "北海道", name: "札幌文化芸術劇場 hitaru" },
      { city: "旭川市", prefecture: "北海道", name: "旭川市民文化会館 大ホール" },
      { city: "青森市", prefecture: "青森県", name: "リンクステーションホール青森" },
      { city: "仙台市", prefecture: "宮城県", name: "仙台サンプラザホール" },
      { city: "郡山市", prefecture: "福島県", name: "けんしん郡山文化センター 大ホール" },
      { city: "さいたま市", prefecture: "埼玉県", name: "大宮ソニックシティ 大ホール" },
      { city: "東京都", prefecture: "東京都", name: "東京国際フォーラム ホールA" },
      { city: "東京都", prefecture: "東京都", name: "NHKホール" },
      { city: "横浜市", prefecture: "神奈川県", name: "神奈川県民ホール" },
      { city: "新潟市", prefecture: "新潟県", name: "新潟県民会館 大ホール" },
      { city: "金沢市", prefecture: "石川県", name: "本多の森 北電ホール" },
      { city: "長野市", prefecture: "長野県", name: "ホクト文化ホール 大ホール" },
      { city: "名古屋市", prefecture: "愛知県", name: "愛知県芸術劇場 大ホール" },
      { city: "大阪市", prefecture: "大阪府", name: "フェスティバルホール" },
      { city: "神戸市", prefecture: "兵庫県", name: "神戸国際会館 こくさいホール" },
      { city: "広島市", prefecture: "広島県", name: "広島文化学園HBGホール" },
      { city: "高松市", prefecture: "香川県", name: "レクザムホール 大ホール" },
      { city: "松山市", prefecture: "愛媛県", name: "松山市民会館 大ホール" },
      { city: "福岡市", prefecture: "福岡県", name: "福岡サンパレス" },
      { city: "熊本市", prefecture: "熊本県", name: "熊本城ホール メインホール" },
      { city: "鹿児島市", prefecture: "鹿児島県", name: "川商ホール 第1ホール" },
      { city: "那覇市", prefecture: "沖縄県", name: "那覇文化芸術劇場なはーと 大劇場" }
    ],
    arena: [
      { city: "札幌市", prefecture: "北海道", name: "北海きたえーる" },
      { city: "青森市", prefecture: "青森県", name: "マエダアリーナ" },
      { city: "仙台市", prefecture: "宮城県", name: "ゼビオアリーナ仙台" },
      { city: "さいたま市", prefecture: "埼玉県", name: "さいたまスーパーアリーナ" },
      { city: "東京都", prefecture: "東京都", name: "有明アリーナ" },
      { city: "横浜市", prefecture: "神奈川県", name: "横浜アリーナ" },
      { city: "千葉市", prefecture: "千葉県", name: "LaLa arena TOKYO-BAY" },
      { city: "新潟市", prefecture: "新潟県", name: "朱鷺メッセ 新潟コンベンションセンター" },
      { city: "静岡市", prefecture: "静岡県", name: "静岡エコパアリーナ" },
      { city: "名古屋市", prefecture: "愛知県", name: "IGアリーナ" },
      { city: "大阪市", prefecture: "大阪府", name: "大阪城ホール" },
      { city: "神戸市", prefecture: "兵庫県", name: "ワールド記念ホール" },
      { city: "広島市", prefecture: "広島県", name: "広島グリーンアリーナ" },
      { city: "福岡市", prefecture: "福岡県", name: "マリンメッセ福岡 A館" },
      { city: "熊本市", prefecture: "熊本県", name: "グランメッセ熊本" },
      { city: "沖縄市", prefecture: "沖縄県", name: "沖縄サントリーアリーナ" }
    ],
    dome: [
      { city: "札幌市", prefecture: "北海道", name: "大和ハウス プレミストドーム" },
      { city: "東京都", prefecture: "東京都", name: "東京ドーム" },
      { city: "さいたま市", prefecture: "埼玉県", name: "ベルーナドーム" },
      { city: "千葉市", prefecture: "千葉県", name: "ZOZOマリンスタジアム" },
      { city: "名古屋市", prefecture: "愛知県", name: "バンテリンドーム ナゴヤ" },
      { city: "大阪市", prefecture: "大阪府", name: "京セラドーム大阪" },
      { city: "神戸市", prefecture: "兵庫県", name: "ほっともっとフィールド神戸" },
      { city: "福岡市", prefecture: "福岡県", name: "みずほPayPayドーム福岡" }
    ],
    outdoor: [
      { city: "函館市", prefecture: "北海道", name: "緑の島 特設ステージ" },
      { city: "札幌市", prefecture: "北海道", name: "札幌芸術の森 野外ステージ" },
      { city: "岩見沢市", prefecture: "北海道", name: "いわみざわ公園 野外音楽堂キタオン" },
      { city: "ひたちなか市", prefecture: "茨城県", name: "国営ひたち海浜公園 特設会場" },
      { city: "東京都", prefecture: "東京都", name: "日比谷野外大音楽堂" },
      { city: "富士吉田市", prefecture: "山梨県", name: "富士急ハイランド コニファーフォレスト" },
      { city: "長野市", prefecture: "長野県", name: "長野オリンピックスタジアム 特設会場" },
      { city: "大阪市", prefecture: "大阪府", name: "万博記念公園 特設会場" },
      { city: "淡路市", prefecture: "兵庫県", name: "淡路夢舞台 特設ステージ" },
      { city: "北九州市", prefecture: "福岡県", name: "ミクニワールドスタジアム北九州" }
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

  function createTourStops(scale, startDate, timePlan, requestedCount = 8) {
    const regionByPrefecture = {
      "北海道": "北海道",
      "青森県": "東北", "岩手県": "東北", "宮城県": "東北", "秋田県": "東北", "山形県": "東北", "福島県": "東北",
      "茨城県": "関東", "栃木県": "関東", "群馬県": "関東", "埼玉県": "関東", "千葉県": "関東", "東京都": "関東", "神奈川県": "関東",
      "新潟県": "中部・北陸", "富山県": "中部・北陸", "石川県": "中部・北陸", "福井県": "中部・北陸", "山梨県": "中部・北陸", "長野県": "中部・北陸", "岐阜県": "中部・北陸", "静岡県": "中部・北陸", "愛知県": "中部・北陸",
      "三重県": "関西", "滋賀県": "関西", "京都府": "関西", "大阪府": "関西", "兵庫県": "関西", "奈良県": "関西", "和歌山県": "関西",
      "鳥取県": "中国・四国", "島根県": "中国・四国", "岡山県": "中国・四国", "広島県": "中国・四国", "山口県": "中国・四国", "徳島県": "中国・四国", "香川県": "中国・四国", "愛媛県": "中国・四国", "高知県": "中国・四国",
      "福岡県": "九州", "佐賀県": "九州", "長崎県": "九州", "熊本県": "九州", "大分県": "九州", "宮崎県": "九州", "鹿児島県": "九州",
      "沖縄県": "沖縄"
    };
    const regionOrder = ["北海道", "東北", "関東", "中部・北陸", "関西", "中国・四国", "九州", "沖縄"];
    const pool = [...(venues[scale] || venues.hall)];
    const grouped = new Map(regionOrder.map(region => [region, []]));
    pool.forEach(venue => {
      const region = regionByPrefecture[venue.prefecture] || "その他";
      if (!grouped.has(region)) grouped.set(region, []);
      grouped.get(region).push(venue);
    });

    // Shuffle both the regional blocks and the venues inside each block.
    const activeRegions = shuffle([...grouped.keys()].filter(region => grouped.get(region).length));
    const randomizedRoute = activeRegions.flatMap(region => shuffle(grouped.get(region)));
    const count = Math.max(1, Math.min(20, Number(requestedCount) || 8));
    const selected = [];
    // If more performances are requested than distinct venues, repeat the randomized route.
    while (selected.length < count) {
      selected.push(...randomizedRoute.slice(0, count - selected.length));
    }
    const interval = randomInt(5, 9);
    return selected.map((venue, index) => {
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
    const requestedStops = Number(event.tourStopCount || (event.generationOptions && event.generationOptions.tourStopCount) || 8);
    const tourStops = event.eventType === "tour" ? createTourStops(scale, startDate, timePlan, requestedStops) : [];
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
      eventFormat: event.eventType === "tour" ? `全国ツアー（全${tourStops.length}公演の架空設定）` : event.eventType === "festival" ? "1日開催フェスティバル" : "単独公演・特別イベント",
      status: "架空のイベント企画",
      planningNote: "開催日・会場・出演者・料金・進行はすべて本アプリが作成した架空の設定です。実際の開催・出演・販売情報ではありません。"
    };
  }

  function formatYen(value) {
    return `¥${Number(value).toLocaleString("ja-JP")}（税込想定）`;
  }

  window.CAEventProfile = { create, formatYen };
})();
