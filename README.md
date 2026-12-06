# koshiyasui — 写真ポートフォリオ

軽量な静的サイトです。HTML / CSS / JavaScriptのみで構成し、フレームワーク・外部ライブラリ・Webフォントを使用していません。

## GitHub Pagesで公開する

1. GitHubで新しいリポジトリを作成します。
2. リポジトリ名は **`koshiyasuiwork.github.io`** にします。
3. このZIPを展開し、中にあるファイルとフォルダをリポジトリの直下へアップロードします。
   - `index.html`
   - `about.html`
   - `assets/`
   - `README.md`
4. GitHubのリポジトリで **Settings → Pages** を開きます。
5. **Build and deployment** の Source を **Deploy from a branch** にします。
6. Branch を **main**、フォルダを **/(root)** にして Save します。
7. 数分後、`https://koshiyasuiwork.github.io/` で公開されます。

## 写真を追加する

### 1. 画像ファイルを置く

- ストリートフォト：`assets/images/street/`
- ポートレート：`assets/images/portrait/`

画像ファイル名は半角英数字とハイフンを推奨します。例：`tokyo-crossing-01.webp`

### 2. 作品データを登録する

`assets/js/portfolio.js` を開き、冒頭の `works` 配列に作品情報を追加します。

例：

```js
{
  title: "Toward The Light Exit",
  date: "2026-10-15",
  category: "STREET PHOTOGRAPHY",
  image: "assets/images/street/toward-the-light-exit.webp",
  alt: "都市の光と人物を捉えたモノクロ写真",
  location: "撮影場所の名称",
  map: "https://www.google.com/maps/search/?api=1&query=撮影場所",
  description: "作品の意図や撮影時に意識したことを記入します。"
}
```

- `date` は `YYYY-MM-DD` 形式。
- `image` は画像ファイルの場所。
- `map` はGoogleマップのURL。不要なら空文字で構いません。
- 作品は撮影日の新しい順に自動で並び、年月ごとにまとまります。
- 写真をクリックすると詳細が開きます。

## YouTube動画を追加する

`about.html` の「CREATIVE PROCESS」内にある各動画項目へ、YouTubeの埋め込みコードを追加します。YouTube側で「共有 → 埋め込む」から取得できる `<iframe>` を利用してください。動画が未完成なら、現在の「動画準備中」の表示のままで問題ありません。

## サイト情報

- 表示名：koshiyasui
- サイトタイトル：これまでの活動
- Instagram：https://www.instagram.com/koshisnap/
- 受賞歴：TIFA 2026 — Honorable Mention / Special Categories — Street Photography
- 受賞作品：Toward The Light Exit

## 軽量化の方針

- 外部ライブラリなし
- Webフォントなし
- ビルド工程なし
- 写真は `loading="lazy"` で遅延読み込み
- 画像はWebPまたはAVIFを推奨
- 画像は長辺1600〜2000px程度を目安に、品質を確認しながら圧縮
