# DeepSeek 料金インジケーター

[Русский](README.md) · [English](README.en.md) · [简体中文](README.zh.md) · **日本語** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md)

> **AI 生成。** このプラグインのコード、テスト、ドキュメント、翻訳、アートワークはすべて AI によって生成されました。

`@local/deepseek-tariff-indicator` は DeepSeek Harness 用のプラグインです。チャット入力欄のモデル選択欄に DeepSeek API の現在の料金 — **PEAK** または **OFF-PEAK** — を表示し、次の料金切り替えまでのカウントダウンを毎秒更新します。

リポジトリ: [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator)

- インジケーターは DeepSeek の公式ルート（`deepseek-account` と `deepseek-official`）にのみ表示されます。サードパーティのモデルやリセラーには表示されません。
- **PEAK** のときはバッジ、ドット、文字が赤くなります。**OFF-PEAK** にはテーマの緑色が使われます。
- マウスを重ねると、ローカルタイムゾーンでの切り替え時刻と次の料金が表示されます。
- 計算はすべてブラウザー内でシステムクロックを使って行われます。プラグインはネットワーク通信を行わず、会話を読み取らず、データを送信しません。

## スクリーンショット

### OFF-PEAK

![選択中のモデルの横に表示される緑色の OFF-PEAK バッジとカウントダウン](docs/screenshots/off-peak.png)

### PEAK

![選択中のモデルの横に表示される赤色の PEAK バッジとカウントダウン](docs/screenshots/peak.png)

スクリーンショットは実行中の DeepSeek Harness で撮影しました。2 枚目の PEAK
状態は DevTools で時計を一時的にずらして再現したもので、バッジとそのスタイル
は実際のものです。

## 言語

料金のツールチップと Plugin Manager に表示されるプラグインの説明は、
DeepSeek Harness の組み込み言語 `ru`、`en`、`zh`、`ja`、`es`、`fr`、`de`、
`pt`（ロシア語、英語、簡体字中国語、日本語、スペイン語、フランス語、ドイツ語、
ポルトガル語）に翻訳されています。説明とタイトルは `locale/*.json`、UI の
テキストは `client.js` にあります。翻訳がない場合は英語が使われます。
README も 8 言語すべてに翻訳されています。

## 料金スケジュール

プラグインは [DeepSeek 公式料金ページ](https://api-docs.deepseek.com/quick_start/pricing/)に従います。

- **PEAK** — 平日の 01:00–04:00 と 06:00–10:00 UTC（中国の法定祝日を除く）。
- **OFF-PEAK** — それ以外のすべての時間。週末と中国の法定祝日の終日を含みます。

時刻の境界は UTC で計算されるため、ユーザーのタイムゾーンに依存しません。
2026 年と 2027 年の中国の法定祝日カレンダーは、中国政府の公式通知に基づいて
同梱しています。

- [2026 年](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm)
- [2027 年](https://www.gov.cn/zhengce/content/202611/content_7085101.htm)

振替出勤の週末は PEAK になりません。DeepSeek は週末のすべての時間が
OFF-PEAK であると明記しています。2026–2027 年以外の年には平日のルールのみを
適用するため、次のスケジュールが公表されたらカレンダーを追加する必要があります。
カレンダーが現在の年または次の切り替えの年をカバーしていない間は、ホバー時の
ツールチップに祝日の例外が適用されないことが明示されます。

## インジケーターの表示位置

プラグインはモデルセレクター内の標準スロット `conversation.input.model.label`
に組み込まれます。ドロップダウンリストやその行では重複せず、通常のモデル名が
そのまま表示されます。ツールバーに余裕がない場合、DeepSeek Harness は標準の
セレクターと同様にモデル名をアイコンへ折りたたみます。

例:

- `PEAK · 03:25:18` — 赤色のバッジ
- `OFF-PEAK · 11:56:03` — 緑色のバッジ
- 週末はカウントダウンが 1 日を超えることがあります（例: `OFF-PEAK · 63:00:00`）

## インストール

[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
から `.tgz` アーカイブをダウンロードし、その直接リンクを **Plugins → Add plugin**
に貼り付けてください。DSH は同梱のパッケージマネージャーでプラグインを
インストールします。Git や npm は不要です。

ローカル開発では `deepseek-tariff-indicator` ディレクトリはローカルのバンドル
パッケージです。**Plugins → Add plugin** からこのディレクトリを選んで
インストールするか、`plugin_manager` の `install_bundle` アクションにこの
ディレクトリの絶対パスを渡してください。パッケージに依存関係はありません。

インストール後、画面が自動で更新されない場合は DeepSeek Harness のウィンドウを
更新してください。プラグインに設定は不要です。プラグインを無効化または削除
すると、バッジ、スタイル、タイマー、辞書がすべて削除されます。

## テスト

テストは組み込みの Node.js で実行します。

```text
node --test tests/*.test.mjs
```

ピーク時間帯の境界、週末、2026–2027 年の祝日、カウントダウン、書式、
プロバイダーの判定、8 言語の翻訳、メタデータ、スクリーンショット、
スロット登録を検証します。
