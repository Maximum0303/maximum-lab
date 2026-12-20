/*
 * C&A EVENT GENERATOR — curated starter song library
 * This is a non-exhaustive seed selection, not a complete discography.
 * Song titles and release/album associations are used as bibliographic metadata.
 * No lyrics, audio, or artwork are included.
 *
 * Reference discographies:
 * CHAGE and ASKA: https://www.chage-aska.net/discography/
 * Chage / MULTI MAX: https://chage.jp/discography/
 * ASKA: https://www.yamahamusic.co.jp/s/ymc/artist/113
 *
 * Fields:
 * artist = ca | chage | aska | multimax
 * energy = high | mid | ballad
 * tier = signature | fan | deep
 * roles = opener | finale | encore (optional hints for ordering)
 * minutes = estimated planning length, not an official track duration
 */
(function () {
  "use strict";

  const rows = [
    // CHAGE and ASKA — curated selection
    ["ca","ひとり咲き",1979,"SINGLE","mid","signature","opener"],
    ["ca","万里の河",1980,"熱風 / SINGLE","mid","signature","encore"],
    ["ca","男と女",1981,"SINGLE","ballad","fan","encore"],
    ["ca","熱い想い",1982,"熱い想い","mid","fan",""],
    ["ca","マリオネット",1983,"SINGLE","high","fan","opener"],
    ["ca","MOON LIGHT BLUES",1984,"INSIDE CHAGE&ASKA V","ballad","fan",""],
    ["ca","標的",1984,"Z=One / SINGLE","high","fan","opener"],
    ["ca","オンリー・ロンリー",1985,"Z=One / SINGLE","mid","fan",""],
    ["ca","モーニングムーン",1986,"SINGLE / SUPER BEST II","high","signature","opener"],
    ["ca","黄昏を待たずに",1986,"SINGLE / SUPER BEST II","high","fan",""],
    ["ca","Count Down",1986,"SINGLE / SUPER BEST II","high","fan","opener"],
    ["ca","指環が泣いた",1986,"Mr.ASIA / SINGLE","mid","fan",""],
    ["ca","SAILOR MAN",1987,"Mr.ASIA / SINGLE","high","fan","opener"],
    ["ca","ロマンシングヤード",1987,"SINGLE","high","fan","opener"],
    ["ca","恋人はワイン色",1988,"SINGLE","mid","signature",""],
    ["ca","ラプソディ",1988,"SINGLE / ENERGY","high","fan","opener"],
    ["ca","Trip",1988,"ENERGY / SINGLE","mid","fan",""],
    ["ca","WALK",1989,"SINGLE / PRIDE","ballad","signature","encore"],
    ["ca","LOVE SONG",1989,"SINGLE / PRIDE","ballad","signature","encore"],
    ["ca","PRIDE",1989,"PRIDE","ballad","signature","finale"],
    ["ca","DO YA DO",1990,"SINGLE / SEE YA","high","fan","opener"],
    ["ca","太陽と埃の中で",1991,"SINGLE / SEE YA","high","signature","opener"],
    ["ca","SAY YES",1991,"TREE / SINGLE","ballad","signature","encore"],
    ["ca","僕はこの瞳で嘘をつく",1991,"TREE / SINGLE","high","signature","opener"],
    ["ca","BIG TREE",1991,"TREE","high","signature","finale"],
    ["ca","クルミを割れた日",1991,"TREE","mid","deep",""],
    ["ca","no no darlin'",1992,"GUYS / SINGLE","mid","fan",""],
    ["ca","if",1992,"SINGLE / Yin&Yang","ballad","fan",""],
    ["ca","GUYS",1992,"GUYS","high","fan","opener"],
    ["ca","YAH YAH YAH",1993,"SINGLE / RED HILL","high","signature","finale"],
    ["ca","Sons and Daughters",1993,"SINGLE / RED HILL","high","fan",""],
    ["ca","You are free",1993,"SINGLE / RED HILL","ballad","fan",""],
    ["ca","なぜに君は帰らない",1993,"SINGLE / RED HILL","high","fan","opener"],
    ["ca","RED HILL",1993,"RED HILL","high","fan","finale"],
    ["ca","HEART",1994,"SINGLE / Code Name.1 Brother Sun","high","fan",""],
    ["ca","On Your Mark",1994,"SINGLE / Code Name.1 Brother Sun","mid","signature","finale"],
    ["ca","めぐり逢い",1994,"SINGLE / Code Name.1 Brother Sun","ballad","signature","encore"],
    ["ca","Something There",1995,"SINGLE / Code Name.1 Brother Sun","high","fan",""],
    ["ca","river",1996,"SINGLE","ballad","deep",""],
    ["ca","この愛のために",1999,"SINGLE / NO DOUBT","mid","fan",""],
    ["ca","群れ",1999,"SINGLE / NO DOUBT","high","deep",""],
    ["ca","not at all",2001,"NOT AT ALL","ballad","fan","finale"],
    ["ca","ロケットの樹の下で",2001,"SINGLE / NOT AT ALL","mid","fan",""],
    ["ca","C-46",2001,"SINGLE / NOT AT ALL","ballad","fan","encore"],
    ["ca","パラシュートの部屋で",2001,"SINGLE / NOT AT ALL","mid","fan",""],
    ["ca","夢の飛礫",2001,"SINGLE / NOT AT ALL","mid","deep",""],
    ["ca","36度線 -1995夏-",2004,"SINGLE","high","fan","opener"],
    ["ca","僕はMusic",2004,"SINGLE","high","fan","opener"],
    ["ca","Here&There",2007,"SINGLE","mid","fan",""],
    ["ca","Man and Woman",2007,"SINGLE","ballad","fan","encore"],

    // CHAGE — solo catalogue and Chage solo recordings
    ["chage","トウキョータワー",1998,"PROLOGUE / SINGLE","mid","signature","opener"],
    ["chage","waltz",2008,"SINGLE","ballad","fan",""],
    ["chage","アイシテル",2008,"アイシテル","ballad","signature","encore"],
    ["chage","Many Happy Returns",2009,"Many Happy Returns","mid","fan",""],
    ["chage","トウキョータワー（SINGLE VERSION）",2009,"Many Happy Returns","mid","fan",""],
    ["chage","レノンのミスキャスト",2009,"Many Happy Returns","mid","deep",""],
    ["chage","他愛もない僕の唄だけど",2009,"Many Happy Returns","ballad","deep",""],
    ["chage","ふたりの愛ランド 2009",2009,"Many Happy Returns","high","signature","encore"],
    ["chage","&C",2010,"&C","mid","deep",""],
    ["chage","まわせ大きな地球儀",2010,"&C / SINGLE","high","signature","opener"],
    ["chage","Knockin' On The Hill",2010,"&C","high","deep",""],
    ["chage","ふわり",2010,"&C","ballad","deep",""],
    ["chage","手を握った",2010,"&C","ballad","fan",""],
    ["chage","春の雪",2010,"&C","ballad","fan",""],
    ["chage","All You Need Is Live",2010,"&C","high","fan","opener"],
    ["chage","無敵の海へ The Fishes",2010,"&C","high","deep",""],
    ["chage","Windy Road 2010",2010,"&C","high","fan","finale"],
    ["chage","TOKYO MOON",2011,"TOKYO MOON","mid","fan",""],
    ["chage","GO! GO! GO!",2012,"GO! GO! GO!","high","fan","opener"],
    ["chage","永い一日",2014,"永い一日","ballad","deep",""],
    ["chage","equal",2014,"equal","mid","fan",""],
    ["chage","天使がくれたハンマー",2015,"hurray!","high","fan",""],
    ["chage","もうひとつのLOVE SONG",2016,"Another Love Song","ballad","fan","encore"],
    ["chage","たった一度の人生ならば",2017,"SINGLE / 音道","high","fan","finale"],
    ["chage","Viva! Happy Birthday!",2018,"音道","high","deep",""],
    ["chage","終章（エピローグ） MEMORIAL VERSION",2018,"音道","ballad","fan","encore"],
    ["chage","Mimosa",2019,"feedback","mid","fan",""],
    ["chage","Love Balance",2019,"feedback","high","deep",""],
    ["chage","君に逢いたいだけ",2020,"Boot up!!","ballad","signature","encore"],
    ["chage","Swing＆Groove",2020,"Boot up!!","high","fan","opener"],
    ["chage","No.3",2020,"Boot up!!","high","deep",""],
    ["chage","僕だけのピンナップガール",2020,"Boot up!!","mid","deep",""],
    ["chage","うたたね",2020,"Boot up!!","ballad","deep",""],
    ["chage","飾りのない歌",2024,"飾りのない歌","mid","signature","finale"],
    ["chage","Begins Now〜万華鏡の刹那〜",2024,"飾りのない歌","high","fan","opener"],
    ["chage","横顔の月",2024,"飾りのない歌","ballad","fan",""],

    // ASKA — solo catalogue
    ["aska","伝わりますか",1988,"SCENE","ballad","fan",""],
    ["aska","蘇州夜曲",1988,"SCENE","ballad","deep",""],
    ["aska","予感",1988,"SCENE","ballad","fan",""],
    ["aska","MY Mr.LONELY HEART",1988,"SCENE","mid","fan",""],
    ["aska","夢はるか",1988,"SCENE","ballad","deep",""],
    ["aska","SCENE",1988,"SCENE","mid","deep",""],
    ["aska","ふたり",1988,"SCENE","ballad","deep",""],
    ["aska","今でも",1988,"SCENE","ballad","fan",""],
    ["aska","最後の場面",1988,"SCENE","ballad","deep",""],
    ["aska","MIDNIGHT 2 CALL",1988,"SCENE / Made in ASKA","mid","fan",""],
    ["aska","はじまりはいつも雨",1991,"SCENE II / SINGLE","ballad","signature","encore"],
    ["aska","けれど空は青〜close friend〜",1991,"SCENE II","mid","fan",""],
    ["aska","Love is alive",1991,"SCENE II","ballad","fan",""],
    ["aska","DAYS OF DREAM",1991,"SCENE II","mid","deep",""],
    ["aska","恋",1991,"SCENE II","ballad","deep",""],
    ["aska","都会の空",1991,"SCENE II","mid","deep",""],
    ["aska","風の住む町",1991,"SCENE II","mid","fan",""],
    ["aska","PLEASE",1991,"SCENE II","ballad","deep",""],
    ["aska","君が愛を語れ",1991,"SCENE II","mid","fan","finale"],
    ["aska","止まった時計",1991,"SCENE II","ballad","fan",""],
    ["aska","晴天を誉めるなら夕暮れを待て",1995,"SINGLE","high","signature","opener"],
    ["aska","月が近づけば少しはましだろう",1995,"SINGLE","mid","fan",""],
    ["aska","ID",1997,"ID","high","signature","opener"],
    ["aska","ONE",2001,"ONE","mid","fan","finale"],
    ["aska","心に花の咲く方へ",2003,"SCENE III","ballad","fan","encore"],
    ["aska","UNI-VERSE",2008,"KICKS / Made in ASKA","high","signature","finale"],
    ["aska","いろんな人が歌ってきたように",2008,"We are the Fellows","mid","fan",""],
    ["aska","FUKUOKA",2017,"Too many people / Made in ASKA","mid","signature",""],
    ["aska","Be free",2017,"Too many people","high","fan","opener"],
    ["aska","リハーサル",2017,"Too many people","high","deep",""],
    ["aska","東京",2017,"Too many people","mid","fan",""],
    ["aska","X1",2017,"Too many people","high","deep",""],
    ["aska","それでいいんだ今は",2017,"Too many people","mid","fan",""],
    ["aska","Too many people",2017,"Too many people","high","signature",""],
    ["aska","と、いう話さ",2017,"Too many people","high","fan",""],
    ["aska","元気か自分",2017,"Too many people","high","fan",""],
    ["aska","通り雨",2017,"Too many people","ballad","deep",""],
    ["aska","信じることが楽さ",2017,"Too many people","mid","deep",""],
    ["aska","未来の勲章",2017,"Too many people","high","fan","finale"],
    ["aska","しゃぼん",2017,"Too many people","ballad","deep",""],
    ["aska","cry",2018,"Made in ASKA","ballad","fan","encore"],
    ["aska","I'm busy",2018,"Made in ASKA","high","fan","opener"],
    ["aska","you ＆ me",2018,"Made in ASKA","mid","deep",""],
    ["aska","In My Circle",2018,"Made in ASKA","mid","deep",""],
    ["aska","メリーゴーランド",2018,"Made in ASKA","high","fan",""],

    // MULTI MAX — distinct group repertoire
    ["multimax","MOFU",1989,"HEAVEN","high","deep","opener"],
    ["multimax","MULTI MAXのテーマ",1989,"HEAVEN","high","signature","opener"],
    ["multimax","OH MY GOD!",1989,"HEAVEN","high","fan",""],
    ["multimax","MEBIUS",1989,"HEAVEN","mid","deep",""],
    ["multimax","SOME DAY",1989,"HEAVEN / SINGLE","mid","signature","encore"],
    ["multimax","I MISS YOU",1989,"HEAVEN","ballad","fan",""],
    ["multimax","MOON",1989,"HEAVEN","ballad","deep",""],
    ["multimax","GO CRAZY",1989,"HEAVEN","high","fan",""],
    ["multimax","BON VOYAGE",1989,"HEAVEN","mid","fan","finale"],
    ["multimax","BELIEVE",1989,"HEAVEN","mid","fan",""],
    ["multimax","WINDY ROAD",1991,"STILL / SINGLE","high","signature","finale"],
    ["multimax","SURPRISE",1991,"STILL","high","fan","opener"],
    ["multimax","DEEP",1991,"STILL","mid","deep",""],
    ["multimax","LEAVE IT TO THE FUTURE",1991,"STILL","high","fan",""],
    ["multimax","THE WOMAN I LOVE",1991,"STILL","ballad","deep",""],
    ["multimax","Milky Way Blues",1991,"STILL / Oki Doki!","mid","fan",""],
    ["multimax","WORKING",1991,"STILL","high","deep",""],
    ["multimax","THAT'S LIFE",1991,"STILL","mid","deep",""],
    ["multimax","FAIRY TALE",1991,"STILL","ballad","fan",""],
    ["multimax","MOFUII",1992,"Human","high","fan","opener"],
    ["multimax","PARADISE",1992,"Human","high","fan",""],
    ["multimax","I JUST WANNA SLEEP",1992,"Human","high","deep",""],
    ["multimax","RAINY DAY",1992,"Human","ballad","deep",""],
    ["multimax","島の娘",1992,"Human","mid","fan",""],
    ["multimax","LOVE",1992,"Human / SINGLE","mid","signature","encore"],
    ["multimax","僕と君のように",1992,"Human","ballad","fan",""],
    ["multimax","NO EXCUSE",1992,"Human","high","deep",""],
    ["multimax","TIME IS FLYING",1992,"Human / SINGLE","high","fan",""],
    ["multimax","WANNA BE YOUR MAN",1993,"RE-BIRTH","high","fan","opener"],
    ["multimax","Hello!",1993,"RE-BIRTH","high","fan",""],
    ["multimax","I CAN'T STOP EATING-食わずにはいられない",1993,"RE-BIRTH","high","deep",""],
    ["multimax","愛してる",1993,"RE-BIRTH","ballad","fan",""],
    ["multimax","TEARS",1993,"RE-BIRTH / SINGLE","ballad","fan",""],
    ["multimax","勇気の言葉",1993,"RE-BIRTH / SINGLE","high","signature","finale"],
    ["multimax","組曲 WANDERING",1993,"RE-BIRTH","mid","deep",""],
    ["multimax","愛がお前をすくい投げ",1994,"Well,Well,Well","high","deep",""],
    ["multimax","MUSIC",1994,"Well,Well,Well","high","fan",""],
    ["multimax","ひらひら",1994,"Well,Well,Well","mid","fan",""],
    ["multimax","月が言い訳をしてる",1994,"Well,Well,Well","ballad","deep",""],
    ["multimax","いいんじゃあないのｫ",1994,"Well,Well,Well","high","deep",""],
    ["multimax","螺旋の舞台",1994,"Well,Well,Well / SINGLE","mid","fan",""],
    ["multimax","愛の空で",1994,"Well,Well,Well / SINGLE","ballad","fan","encore"],
    ["multimax","MARRY ME",1994,"Well,Well,Well","ballad","deep",""],
    ["multimax","暁の三匹",1996,"Oki Doki!","high","fan","opener"],
    ["multimax","どうだい",1996,"Oki Doki! / SINGLE","high","fan",""],
    ["multimax","機嫌が悪いの(Oki Doki!)",1996,"Oki Doki!","high","deep",""],
    ["multimax","Style",1996,"Oki Doki!","high","fan",""],
    ["multimax","Cheer Up",1996,"Oki Doki!","high","fan",""],
    ["multimax","My Treasure",1996,"Oki Doki!","mid","deep",""],
    ["multimax","箱の中身はなんだろう",1996,"Oki Doki!","mid","deep",""],
    ["multimax","Mr.Liverpool",1996,"Oki Doki! / SINGLE","high","fan","finale"],
    ["multimax","官能のEsplendida!",1996,"Oki Doki!","high","deep",""]
  ];

  const artistLabels = {
    ca: "CHAGE and ASKA",
    chage: "CHAGE SOLO",
    aska: "ASKA SOLO",
    multimax: "MULTI MAX"
  };

  const songs = rows.map((row, index) => {
    const [artist, title, year, release, energy, tier, roles] = row;
    return {
      id: `${artist}-${String(index + 1).padStart(3, "0")}`,
      artist,
      artistLabel: artistLabels[artist],
      title,
      year,
      release,
      energy,
      tier,
      roles: roles ? roles.split("|").filter(Boolean) : [],
      // A planning estimate by energy category; not a published track duration.
      estimatedMinutes: energy === "ballad" ? 4.8 : energy === "high" ? 4.2 : 4.4
    };
  });

  window.CA_EVENT_SONGS = {
    version: "0.3.0",
    sources: [
      "https://www.chage-aska.net/discography/",
      "https://chage.jp/discography/",
      "https://www.yamahamusic.co.jp/s/ymc/artist/113"
    ],
    songs,
    artistLabels,
    getCountByArtist() {
      return songs.reduce((counts, song) => {
        counts[song.artist] = (counts[song.artist] || 0) + 1;
        return counts;
      }, {});
    }
  };
})();
