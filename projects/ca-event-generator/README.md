# C&A EVENT GENERATOR — v0.1.0

Maximum Lab向けの、架空のC&A関連イベント名ジェネレーターです。

## v0.1.0の機能

- 対象アーティスト：CHAGE and ASKA / CHAGE / ASKA / MULTI MAX / ALL STARS
- イベント種別：SPECIAL LIVE / TOUR / FESTIVAL / ANNIVERSARY / SPECIAL PROJECT / FAN EVENT
- ネーミング傾向：RANDOM MIX / OFFICIAL / DRAMATIC / PLAYFUL
- 言語：日本語 / ENGLISH / 和洋折衷 / おまかせ
- 会場規模：ライブハウス / ホール / アリーナ / ドーム / 野外
- 作品・時代モチーフ：BIG TREE、PRIDE、RED HILL、GUYS、SAY YES、YAH YAH YAH、On Your Mark、MULTI MAX、WINDY ROAD、Many Happy Returns、ID、UNI-VERSE、ASKA楽曲モチーフ、80年代、90年代、周年、未来
- 任意のカスタムキーワード
- 妄想度 1〜5
- イベント名・副題・キャッチコピー生成
- タイトル情報のコピー
- お気に入り保存（ブラウザのLocalStorage）
- PC・スマートフォン対応

## 起動方法

### もっとも簡単な方法
`index.html` をブラウザで開いてください。v0.1.0は外部API・サーバーを必要としません。

### VS Codeで開く場合
このフォルダーをVS Codeで開き、`index.html` をブラウザで確認してください。Live Server拡張機能を使っても動作します。

## 既存の maximum-lab リポジトリに追加する方法

このプロジェクトは、独立したGitHubリポジトリを新設するのではなく、既存の `maximum-lab` リポジトリ内にサブフォルダーとして置く想定です。

1. ZIPを解凍します。
2. ZIP内の `projects/ca-event-generator` フォルダーを、`maximum-lab` リポジトリのルートに追加します（既存の `projects/` がある場合は、その中に追加します）。
3. `maximum-lab/projects/ca-event-generator/index.html` があることを確認します。
4. `ca-event-generator` フォルダーを含む変更をGitHubへコミット・プッシュします。

既存の `maximum-lab/index.html` や他の作品フォルダーは変更・上書きしません。

### GitHub Pagesでの公開

`maximum-lab` リポジトリでGitHub Pagesがすでに有効になっており、`main` ブランチのルート（`/`）を公開元にしている場合、追加のPages設定は通常不要です。

公開URLは次の形式になります（GitHubユーザー名は実際のものに置き換えてください）。

`https://<GitHubユーザー名>.github.io/maximum-lab/projects/ca-event-generator/`

GitHub Pagesの公開元が別ブランチ・別フォルダーの場合は、その設定に合わせてください。

## ファイル構成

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
            └── generator.js
```

## データを増やすには

`data/catalog.js` の `themes`、`words`、`taglines` に項目を追加すると、生成されるイベント名やコピーのバリエーションを増やせます。

## 保存データについて

お気に入りは、利用中のブラウザのLocalStorageに保存されます。ブラウザのデータ消去や別端末への移行では消える可能性があります。お気に入りのエクスポート・インポートは後続バージョンで追加予定です。

## 注意事項

本アプリが生成するイベント名・開催内容等は架空の企画です。実在の公演、開催予定、出演予定を示すものではありません。公式企画・公認サービスではありません。
