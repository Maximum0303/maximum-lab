# Maximum Lab

**Web Experiments & Prototypes**

Maximum Lab は、Webの試作、実験的なツール、制作途中のアイデアを形にして公開するための個人ラボです。
音楽・データ・Web技術など、思いついたものを小さく作り、動作を試しながら育てていきます。

🌐 **Website:** https://maximum0303.github.io/maximum-lab/

---

## Projects

### 01. CHAGE AND ASKA — 3D Logo Viewer

立体化したロゴをブラウザ上で操作できる3D / WebGL実験です。

- [3D Logo Viewer を開く](./projects/chage-aska-3d-logo/)
- ドラッグで回転、マウスホイールで拡大・縮小
- クローム／ゴールド／ブラックの表面仕上げを切り替え
- 光の演出のON／OFF
- 正面・斜め・側面・上面の視点切り替え

### 02. C&A EVENT GENERATOR

CHAGE and ASKA、Chage、ASKA、MULTI MAXをテーマにした、架空のライブ・イベントを企画して楽しむジェネレーターです。

- [C&A EVENT GENERATOR を開く](./projects/ca-event-generator/)
- イベント名・副題・キャッチコピーの生成
- イベントの開催概要・プロフィールの作成
- ライブ展開を意識したセットリスト生成（オープニング → 前半の盛り上がり → バラード → 再加速 → クライマックス → 本編ラスト／アンコールは独立構成）
- SVG／PNG形式のポスター制作
- イベントコレクション、お気に入り、JSONバックアップ
- セットリスト案の保存・複製・読み込み・2案比較
- 開演時刻から各曲の開始・終了、終演予定までの本格タイムテーブル作成／編集／コピー
- 曲ごとの照明・映像・ステージ・スタッフ向けキュー指示の記録
- アンコールなしのセットリスト構成とオープニング／エンディングフィルム設定
- 舞台配置マップ、スタッフ担当、ステージ転換メモの管理
- ステージ・照明・スクリーン演出のビジュアルプレビュー
- 開演から終演までのキュー再生、前後移動・一時停止・再開に対応したSHOW MODE
- 生成後の左側イベントダッシュボード（概要・曲数・曲目プレビュー・主要操作）
- 楽曲タグ（ジャンル・曲調・編成）の確認・編集

**Current version:** v2.6.0 — GENERATED EVENT DASHBOARD

楽曲カタログは784曲の選曲項目と1,914件の収録履歴で構成されています。これは提供された個人カタログを整理したもので、公式ディスコグラフィーの完全収録を保証するものではありません。分類には選曲補助用の仮分類が含まれます。詳細は [C&A EVENT GENERATOR の README](./projects/ca-event-generator/README.md) と [参照元・収録方針](./projects/ca-event-generator/SOURCES.md) を確認してください。

### 03. CHAGE and ASKA Times

CHAGE and ASKAを題材にした、架空のニュースやIFストーリーを新聞形式で作成できるファンメイドのジェネレーターです。

- [CHAGE and ASKA Times を開く](./projects/chage-and-aska-times.html)
- 300本の創作記事データを収録
- ジャンルを選んで記事を生成（音楽・作品／ライブ／Chage／ASKA／MULTI MAX／珍事件・IF）
- 発行日や紙面の種類を設定
- 新聞形式の紙面プレビュー
- 本文コピー、印刷・PDF保存に対応
- 非公式のファン創作であること、権利物・素材利用に関する注意事項を明記

**Current version:** Ver.1.4.0

本ツールはファンによる非公式の創作物です。実在のニュース、公式発表、本人や関係者の発言・行動を伝えるものではありません。CHAGE and ASKAおよび関連名称・素材の権利は各権利者に帰属します。

---

## Repository structure

新しいプロジェクトは、原則として `projects/プロジェクト名/` に配置します。単体HTMLで構成するプロジェクトは、`projects/` 直下に配置する場合があります。

```text
maximum-lab/
├── index.html
├── README.md
├── maximum-lab-ogp-simple.jpg
└── projects/
    ├── chage-aska-3d-logo/
    │   ├── index.html
    │   └── models/
    ├── ca-event-generator/
    │   ├── index.html
    │   ├── data/
    │   ├── assets/
    │   └── ...
    └── chage-and-aska-times.html
```

各プロジェクトは、可能な限り独立したフォルダまたはファイルで管理します。プロジェクト固有の説明や更新履歴は、それぞれのフォルダ内のREADME、またはツール内の案内に記載します。

---

## GitHub Pages

このリポジトリは GitHub Pages で公開しています。

- **Repository:** https://github.com/maximum0303/maximum-lab
- **Website:** https://maximum0303.github.io/maximum-lab/

公開設定を確認・変更する場合：

1. GitHubリポジトリの **Settings** を開く
2. **Pages** を選択
3. **Build and deployment** の **Source** を `Deploy from a branch` に設定
4. Branch を `main`、Folder を `/(root)` にして保存

変更を `main` ブランチへ反映すると、GitHub Pagesにも順次反映されます。

---

## Notes

- Maximum Lab は個人による試作・実験・技術検証のためのプロジェクトです。
- 掲載内容は開発途中のものを含み、予告なく変更・更新・公開終了する場合があります。
- CHAGE and ASKA、Chage、ASKA、MULTI MAXに関する名称・ロゴ等の権利は、それぞれの権利者に帰属します。
- 本リポジトリに含まれるファン制作物・非公式ツールは、公式団体・権利者によるものではなく、公式な承認・提携を示すものでもありません。
- 本READMEや各プロジェクトの説明は、権利者による許諾、再配布や商用利用の許可を意味するものではありません。

© Maximum Lab

---

## C&A EVENT GENERATOR — Recent updates

### v2.6.0 — Cue Preview Feedback

PREVIEW THIS CUEを押した際、演出指示が未入力でも現在の基本ステージ配置・照明・スクリーン設定でプレビューを実行し、未設定であることを画面上に明示。指定済みの照明・映像・ステージ・合図項目も反映内容をフィードバック表示。

### v2.6.0 — Setlist Visibility & Release History Fix

MAIN SET／ENCOREを常時表示し、更新履歴をv0.1.0からv2.6.0まで補完。
