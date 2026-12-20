# C&A EVENT GENERATOR — v0.2.0

Maximum Lab向けの、CHAGE and ASKA / CHAGE / ASKA / MULTI MAXをテーマにした架空イベント・プロデュースジェネレーターです。

## v0.2.0の機能

### イベント名生成（v0.1.0から継続）
- 対象アーティスト：CHAGE and ASKA / CHAGE / ASKA / MULTI MAX / ALL STARS
- イベント種別：SPECIAL LIVE / TOUR / FESTIVAL / ANNIVERSARY / SPECIAL PROJECT / FAN EVENT
- ネーミング傾向：RANDOM MIX / OFFICIAL / DRAMATIC / PLAYFUL
- 言語：日本語 / ENGLISH / 和洋折衷 / おまかせ
- 会場規模：ライブハウス / ホール / アリーナ / ドーム / 野外
- 作品・時代モチーフ、任意キーワード、妄想度1〜5
- イベント名・副題・キャッチコピー生成

### イベントプロフィール（v0.2.0）
- 架空の開催日・開催地・会場を生成
- 開場・開演・終演予定時刻と公演時間を生成
- アーティスト・出演者構成を生成
- イベントコンセプトを生成
- チケット料金・座席プランを生成
- 当日の進行イメージを生成
- TOURを選択した場合は4公演の架空ツアー日程を生成
- イベント名を変えずにプロフィールだけ再生成
- イベントプロフィール一式をテキストコピー
- お気に入りにイベント名とプロフィールをまとめて保存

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
        ├── data/
        │   └── catalog.js
        └── assets/
            ├── css/
            │   └── style.css
            └── js/
                ├── app.js
                ├── generator.js
                └── profile.js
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
- `data/catalog.js`：アーティスト・作品モチーフ・語彙データ

## 生成データについて

イベント名・日付・会場・出演者・料金・公演内容は、すべて遊びのための架空設定です。実在の公演、開催予定、出演予定、チケット販売情報を示すものではありません。会場名は企画イメージのために用いていますが、実際の利用可否や開催可能性を確認したものではありません。

本アプリはCHAGE and ASKA、CHAGE、ASKA、MULTI MAXの公式企画・公認サービスではありません。各アーティスト名・作品名は識別・創作テーマの目的で使用しています。

## 次の開発予定

- v0.3.0：楽曲データを利用したセットリスト生成
- v0.4.0：ポスター・ロゴ作成と画像書き出し
- v0.5.0：お気に入り一覧・編集・バックアップ／復元
