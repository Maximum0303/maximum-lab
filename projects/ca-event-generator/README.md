# C&A EVENT GENERATOR — v0.3.0

Maximum Lab向けの、CHAGE and ASKA / CHAGE / ASKA / MULTI MAXをテーマにした架空イベント・プロデュースジェネレーターです。

## v0.3.0の機能

### イベント名生成（v0.1.0から継続）
- 対象アーティスト：CHAGE and ASKA / CHAGE / ASKA / MULTI MAX / ALL STARS
- イベント種別：SPECIAL LIVE / TOUR / FESTIVAL / ANNIVERSARY / SPECIAL PROJECT / FAN EVENT
- ネーミング傾向：RANDOM MIX / OFFICIAL / DRAMATIC / PLAYFUL
- 言語：日本語 / ENGLISH / 和洋折衷 / おまかせ
- 会場規模：ライブハウス / ホール / アリーナ / ドーム / 野外
- 作品・時代モチーフ、任意キーワード、妄想度1〜5
- イベント名・副題・キャッチコピー生成

### イベントプロフィール（v0.2.0から継続）
- 架空の開催日・開催地・会場を生成
- 開場・開演・終演予定時刻と公演時間を生成
- アーティスト・出演者構成を生成
- イベントコンセプトを生成
- チケット料金・座席プランを生成
- 当日の進行イメージを生成
- TOURを選択した場合は4公演の架空ツアー日程を生成
- イベント名を変えずにプロフィールだけ再生成
- イベントプロフィール一式をテキストコピー

### セットリスト生成（v0.3.0）
- C&A / CHAGEソロ / ASKAソロ / MULTI MAXの4区分で楽曲を管理
- 初期収録曲183曲（C&A 50曲 / CHAGE 36曲 / ASKA 45曲 / MULTI MAX 52曲）
- ALL STARSでは4区分の楽曲をミックス
- 12 / 15 / 18 / 20 / 24曲から曲数を選択
- バランス重視 / ヒット曲中心 / ファン人気曲中心 / アルバム曲中心 / バラード中心 / アップテンポ中心 / アコースティック寄り
- 本編とアンコールを分けて構成
- オープニング・本編ラスト・アンコール向きの曲に役割ヒントを付けて並べ替え
- 同一セットリスト内の重複選曲を防止
- 曲名・アーティスト区分・年・収録作品を表示
- 推定演奏時間とMC・転換を含む概算時間を表示
- セットリスト単体・イベントプロフィール一式をコピー
- セットリストを含むイベント全体をお気に入りに保存

## 楽曲データについて

`data/songs.js` は、公式ディスコグラフィー等を参考に作成した初期収録用の抜粋データです。完全なディスコグラフィーではありません。今後、収録曲の追加・表記確認・アルバム情報の補完を行えるよう、データと生成ロジックを分離しています。

楽曲の実測演奏時間は現時点で管理していません。画面に表示する演奏時間は、曲調別の仮定値とMC・転換時間による概算であり、実際の公演時間を保証するものではありません。

楽曲タイトル・アーティスト区分・収録作品の確認に参照した主な公式資料は [`SOURCES.md`](SOURCES.md) を参照してください。

## 起動方法

`index.html` をブラウザで開くだけで動作します。外部API・サーバー・データベースは不要です。VS CodeのLive Serverでも確認できます。

## maximum-labリポジトリへの配置

このプロジェクトは、新しいリポジトリを作らず、既存の `maximum-lab` リポジトリ内に配置します。

```text
maximum-lab/
└── projects/
    └── ca-event-generator/
        ├── index.html
        ├── README.md
        ├── SOURCES.md
        ├── data/
        │   ├── catalog.js
        │   └── songs.js
        └── assets/
            ├── css/
            │   └── style.css
            └── js/
                ├── app.js
                ├── generator.js
                ├── profile.js
                └── setlist.js
```

ZIPを解凍すると `projects/ca-event-generator/` が含まれています。その `projects` フォルダーを既存の `maximum-lab` リポジトリのルートへアップロードしてください。既存の `projects` フォルダーがある場合は、中の `ca-event-generator` フォルダーだけを追加・置き換え、他のプロジェクトは残してください。

GitHub Pagesがリポジトリのルートを公開している場合、公開URLは次の形式です。

`https://maximum0303.github.io/maximum-lab/projects/ca-event-generator/`

## ファイル構成

- `index.html`：画面構成
- `assets/css/style.css`：デザイン・レスポンシブ対応
- `assets/js/app.js`：画面操作・保存・コピー
- `assets/js/generator.js`：イベント名の生成
- `assets/js/profile.js`：開催プロフィールの生成
- `assets/js/setlist.js`：セットリストの選曲・構成
- `data/catalog.js`：アーティスト・作品モチーフ・ネーミング語彙データ
- `data/songs.js`：初期収録楽曲データ

## 生成データについて

イベント名・日付・会場・出演者・料金・公演内容・セットリストは、すべて遊びのための架空設定です。実在の公演、開催予定、出演予定、チケット販売情報、実際の演奏曲順を示すものではありません。会場名は企画イメージのために用いていますが、実際の利用可否や開催可能性を確認したものではありません。

本アプリはCHAGE and ASKA、CHAGE、ASKA、MULTI MAXの公式企画・公認サービスではありません。各アーティスト名・作品名・楽曲名は識別・創作テーマの目的で使用しています。本アプリには歌詞・音源・公式ロゴ・アーティスト写真を収録していません。

## 次の開発予定

- v0.4.0：POSTER STUDIO — イベントロゴ・ポスターのデザインと画像書き出し
- v0.5.0：MY COLLECTION — お気に入り一覧・編集・JSONバックアップ／復元
