# 楽曲データ参照元

C&A EVENT GENERATOR v0.5.1の `data/songs.js` は、以下の公式ディスコグラフィー・レーベル資料を参照して作成した初期収録用の抜粋です。全作品・全収録曲を網羅するものではありません。

## CHAGE and ASKA

- 公式ディスコグラフィー（シングル）：https://www.chage-aska.net/discography/single.php
- 公式ディスコグラフィー（アルバム）：https://www.chage-aska.net/discography/album.php
- 『TREE』収録曲：https://www.chage-aska.net/discography/album/tree.php
- 『SUPER BEST II』収録曲：https://www.chage-aska.net/discography/album/super_best2.php
- 『Code Name.1 Brother Sun』収録曲：https://www.chage-aska.net/discography/album/code_name1.php
- 『NOT AT ALL』収録曲：https://www.chage-aska.net/discography/album/not_at_all.php
- 『熱風』収録曲：https://www.chage-aska.net/discography/album/neppu.php
- 『Z=One』収録曲：https://www.chage-aska.net/discography/album/z_one.php
- 『INSIDE CHAGE&ASKA V』収録曲：https://www.chage-aska.net/discography/album/inside.php

## CHAGE / Chage

- Chage公式ディスコグラフィー：https://chage.jp/discography/
- 『&C』収録曲：https://chage.jp/discography/chage/album/003.php
- 『Many Happy Returns』収録曲：https://chage.jp/discography/chage/album/004.php
- 『音道』収録曲：https://chage.jp/discography/chage/album/011.php
- 『feedback』収録曲：https://chage.jp/discography/chage/album/012.php
- 『Boot up!!』収録曲：https://chage.jp/discography/chage/album/013.php
- 『飾りのない歌』収録曲：https://chage.jp/discography/chage/album/019.php

## MULTI MAX

- MULTI MAX公式ディスコグラフィー：https://chage.jp/discography/multi_max/
- 『HEAVEN』収録曲：https://chage.jp/discography/multi_max/album/007.php
- 『STILL』収録曲：https://chage.jp/discography/multi_max/album/006.php
- 『Human』収録曲：https://chage.jp/discography/multi_max/album/005.php
- 『RE-BIRTH』収録曲：https://chage.jp/discography/multi_max/album/003.php
- 『Well,Well,Well』収録曲：https://chage.jp/discography/multi_max/album/002.php
- 『Oki Doki!』収録曲：https://chage.jp/discography/multi_max/album/001.php

## ASKA

- Yamaha Music Communications公式アーティストページ・ディスコグラフィー：https://www.yamahamusic.co.jp/s/ymc/artist/113
- 『SCENE』収録曲：https://www.yamahamusic.co.jp/s/ymc/discography/254
- 『SCENE II』収録曲：https://www.yamahamusic.co.jp/s/ymc/discography/255
- 『Made in ASKA』収録曲：https://www.yamahamusic.co.jp/s/ymc/discography/976
- 『Too many people』収録曲（ASKA Official Channel掲載）：https://www.youtube.com/watch?v=p1EBazEP_Co

## 音楽ジャンルの参考資料（ジャンルは編集上の仮分類）

- AllMusic「Chage & Aska」：グループ全体をPop/Rock・J-Popとして紹介し、初期にはフォークの影響があり、その後メインストリームのポップへ移行したという概説：https://www.allmusic.com/artist/chage-aska-mn0000195039
- AllMusic「TREE」：アルバム単位でPop/Rock、International、Japanese Traditionsとして分類：https://www.allmusic.com/album/tree-mw0000334995
- CDJournal「MULTI MAX / STILL」：『STILL』についてロック色の濃い演奏と紹介：https://artist.cdjournal.com/d/still/1291070618
- 駿河屋「ASKA / SCENE」：『SCENE』をバラード中心の作品として紹介：https://www.suruga-ya.com/en/product/220068211

これらはアーティスト／アルバム単位の概説であり、全183曲それぞれの公式ジャンル表ではありません。`songs.js` の初期ジャンルは制作側による仮分類です。利用者が音源やライブアレンジの印象に合わせて修正できるよう、SONG TAG EDITORを用意しています。

## データについての注意

- `year` は曲の初出・代表的なリリース年を示す目安です。再録・セルフカバー・別バージョンがある曲は、収録作品欄にバージョンの違いを記載する場合があります。
- `release` はデータ作成時に参照したシングル名・アルバム名等です。複数作品に収録された曲について、すべての収録作品を列挙しているわけではありません。
- `estimatedMinutes` は選曲・公演時間表示のための仮定値であり、公式の演奏時間ではありません。
- 楽曲の追加・表記修正を行う際は、上記の公式資料でアーティスト区分と収録作品を再確認してください。

## コレクション機能（v0.5.0）

お気に入りのイベントデータは、ブラウザのLocalStorageに保存します。JSONバックアップはユーザー自身が書き出し・読み込みを行う形式です。保存されたイベントは架空企画であり、実在の開催予定・出演予定を表すものではありません。

## 楽曲タグ編集機能（v0.5.1）

- ジャンル・テンポ・編成を別フィールドで管理します。
- 初期ジャンルはすべて仮分類です。公式のジャンル表記を転載したものではありません。曲単位のジャンルを裏付ける公式資料がない場合は確定情報として扱いません。
- 手動補正は `ca-event-generator-song-metadata-v1` というLocalStorageキーに保存されます。
- 補正データはSONG TAG EDITORからJSONとして書き出し・読み込みできます。
