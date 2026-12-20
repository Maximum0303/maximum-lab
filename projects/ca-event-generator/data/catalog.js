/*
 * C&A EVENT GENERATOR data catalog
 * Add or edit entries here to expand generation variety.
 * Titles and artist names are used as references / creative prompts only.
 */
window.CA_EVENT_CATALOG = {
  artists: {
    ca: { label: "CHAGE and ASKA", shortLabel: "CHAGE and ASKA", color: "blue", aliases: ["C&A", "CHAGE and ASKA"] },
    chage: { label: "CHAGE", shortLabel: "CHAGE", color: "amber", aliases: ["CHAGE"] },
    aska: { label: "ASKA", shortLabel: "ASKA", color: "violet", aliases: ["ASKA"] },
    multimax: { label: "MULTI MAX", shortLabel: "MULTI MAX", color: "teal", aliases: ["MULTI MAX"] },
    allstars: { label: "C&A ALL STARS", shortLabel: "C&A ALL STARS", color: "gold", aliases: ["CHAGE and ASKA", "CHAGE", "ASKA", "MULTI MAX"] }
  },
  themes: {
    "big-tree": { label: "BIG TREE", artist: ["ca"], english: ["BIG TREE", "THE FOREST OF DREAMS", "ROOTS OF TOMORROW"], japanese: ["大樹", "夢を支える大きな樹", "未来へ伸びる枝"], mood: "grand" },
    "pride": { label: "PRIDE", artist: ["ca"], english: ["PRIDE", "TRUE COLORS", "THE SPIRIT WITHIN"], japanese: ["誇り", "胸に刻む物語", "譲れない想い"], mood: "dramatic" },
    "red-hill": { label: "RED HILL", artist: ["ca"], english: ["RED HILL", "BEYOND THE RED LINE", "HORIZON OF FIRE"], japanese: ["赤い丘の向こうへ", "情熱の地平線"], mood: "dramatic" },
    "guys": { label: "GUYS", artist: ["ca"], english: ["GUYS", "THE NEXT GENERATION", "FRIENDS FOREVER"], japanese: ["仲間たちの夜", "いつかの少年たち"], mood: "energetic" },
    "say-yes": { label: "SAY YES", artist: ["ca"], english: ["SAY YES", "WORDS OF LOVE", "YES, AGAIN"], japanese: ["もう一度、YES", "愛を語る夜"], mood: "romantic" },
    "yah-yah-yah": { label: "YAH YAH YAH", artist: ["ca"], english: ["YAH YAH YAH", "BREAK THROUGH", "THE POWER OF NOW"], japanese: ["今を駆け抜けろ", "時代を越える衝動"], mood: "energetic" },
    "on-your-mark": { label: "On Your Mark", artist: ["ca"], english: ["ON YOUR MARK", "READY FOR TOMORROW", "THE FIRST STEP"], japanese: ["その一歩の先へ", "未来へのスタートライン"], mood: "hopeful" },
    "multi-max": { label: "MULTI MAX", artist: ["chage", "multimax"], english: ["MULTI DIMENSION", "MAXIMUM MIXTURE", "BEYOND THE LIMIT"], japanese: ["無限の音楽世界", "自由自在のセッション"], mood: "playful" },
    "windy-road": { label: "WINDY ROAD", artist: ["chage", "multimax"], english: ["WINDY ROAD", "FOLLOW THE WIND", "ROAD TO FREEDOM"], japanese: ["風の吹くままに", "自由への道"], mood: "hopeful" },
    "many-happy": { label: "Many Happy Returns", artist: ["chage"], english: ["MANY HAPPY RETURNS", "HAPPY REUNION", "A GIFT OF MUSIC"], japanese: ["幸せがめぐる場所", "音楽からの贈り物"], mood: "warm" },
    "id": { label: "ID", artist: ["aska"], english: ["ID", "IDENTITY", "THE INNER VOICE"], japanese: ["自分自身へ", "心の輪郭"], mood: "introspective" },
    "uni-verse": { label: "UNI-VERSE", artist: ["aska"], english: ["UNI-VERSE", "INFINITE UNIVERSE", "A UNIVERSE OF VOICES"], japanese: ["無限の宇宙へ", "星々をつなぐ歌"], mood: "cosmic" },
    "晴天": { label: "晴天を誉めるなら夕暮れを待て", artist: ["aska"], english: ["WAIT FOR THE SUNSET", "AFTER THE BLUE SKY"], japanese: ["夕暮れを待つ理由", "晴天のその先へ"], mood: "poetic" },
    "月が近づけば": { label: "月が近づけば少しはましだろう", artist: ["aska"], english: ["WHEN THE MOON COMES CLOSER", "UNDER THE SAME MOON"], japanese: ["月の近くで", "夜空に願いを"], mood: "poetic" },
    "80s": { label: "1980s ERA", artist: ["ca", "chage", "aska", "multimax"], english: ["NEON MEMORIES", "EIGHTIES REWIND", "BACK TO THE BEGINNING"], japanese: ["あの頃のままで", "ネオンが輝いた時代"], mood: "nostalgic" },
    "90s": { label: "1990s ERA", artist: ["ca", "chage", "aska", "multimax"], english: ["NINETIES FOREVER", "THE GOLDEN DECADE", "BACK TO THE 90s"], japanese: ["あの時代をもう一度", "90年代の向こう側"], mood: "nostalgic" },
    anniversary: { label: "ANNIVERSARY", artist: ["ca", "chage", "aska", "multimax"], english: ["THE MILESTONE", "CELEBRATION OF VOICES", "ANNIVERSARY STORY"], japanese: ["記念すべき夜", "重ねた時間のその先へ"], mood: "celebratory" },
    future: { label: "FUTURE", artist: ["ca", "chage", "aska", "multimax"], english: ["NEXT HORIZON", "NEW CHAPTER", "TOMORROW STARTS NOW"], japanese: ["まだ見ぬ明日へ", "新しい物語の始まり"], mood: "hopeful" }
  },
  words: {
    official: {
      enLead: ["THE ETERNAL", "SPECIAL", "ONE NIGHT", "THE LEGEND", "FOREVER", "THE BEST OF", "PREMIUM"],
      enTail: ["JOURNEY", "STORY", "SYMPHONY", "ENCOUNTER", "HISTORY", "CONCERT", "LIVE"],
      jaLead: ["永遠の", "特別な", "時を越える", "音楽がつなぐ", "軌跡の", "約束の"],
      jaTail: ["物語", "一夜", "旅路", "記憶", "旋律", "奇跡"]
    },
    dramatic: {
      enLead: ["BEYOND THE", "INFINITE", "RISING", "UNBREAKABLE", "LIGHT OF THE", "DESTINY OF", "THE LAST"],
      enTail: ["HORIZON", "UNIVERSE", "DREAM", "VOICES", "FRONTIER", "REBIRTH", "PROMISE"],
      jaLead: ["限界の向こうへ", "果てしない", "運命を越えて", "光の中へ", "奇跡が生まれる", "新たな伝説の"],
      jaTail: ["地平線", "宇宙", "鼓動", "約束", "旅立ち", "序章"]
    },
    playful: {
      enLead: ["GOOD VIBES", "CHA CHA CHA", "HAPPY-GO-LUCKY", "MUSIC JAM", "MAXIMUM", "PARTY ON"],
      enTail: ["NIGHT", "CARNIVAL", "JUNCTION", "MIXTURE", "PARADE", "FESTA"],
      jaLead: ["音楽ざんまい", "みんなで一緒に", "ちょっと特別な", "ごきげんな", "自由気ままな"],
      jaTail: ["大作戦", "音楽祭", "大集合", "パーティー", "夜会", "祭典"]
    }
  },
  eventTypes: {
    live: { label: "SPECIAL LIVE", suffixEn: "LIVE", suffixJa: "スペシャルライブ" },
    tour: { label: "CONCERT TOUR", suffixEn: "TOUR", suffixJa: "コンサートツアー" },
    festival: { label: "MUSIC FESTIVAL", suffixEn: "FESTIVAL", suffixJa: "音楽フェスティバル" },
    anniversary: { label: "ANNIVERSARY PROJECT", suffixEn: "ANNIVERSARY", suffixJa: "周年記念企画" },
    special: { label: "SPECIAL PROJECT", suffixEn: "SPECIAL PROJECT", suffixJa: "スペシャルプロジェクト" },
    fan: { label: "FAN EVENT", suffixEn: "FAN MEETING", suffixJa: "ファンイベント" }
  },
  scales: {
    small: { label: "LIVE HOUSE", japanese: "ライブハウス" },
    hall: { label: "HALL", japanese: "ホール" },
    arena: { label: "ARENA", japanese: "アリーナ" },
    dome: { label: "DOME", japanese: "ドーム" },
    outdoor: { label: "OUTDOOR", japanese: "野外会場" }
  },
  taglines: {
    official: ["時を越えて、音楽はひとつになる。", "重ねた軌跡の、その先へ。", "忘れられない声が、ここにある。", "あの日の感動を、もう一度。"],
    dramatic: ["ふたつの声が、まだ見ぬ未来を切り拓く。", "その一夜が、新しい伝説になる。", "時空を越えて、すべての想いが響き合う。", "限界の向こうに、音楽の奇跡を。"],
    playful: ["音楽が好きなら、それでいい。", "今夜は思いきり、楽しもう。", "予定調和なんて、つまらない。", "遊び心に、終わりはない。"]
  }
};
