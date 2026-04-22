# switchbot-cli-work

SwitchBot 温湿度計の値を定期取得し、GitHub Pages で一覧表示するための小さな実験用リポジトリです。

## できること

- SwitchBot OpenAPI から温湿度計の値を取得
- GitHub Actions で定期実行
- `latest.json` に最新値を出力
- `history.jsonl` に履歴を蓄積
- GitHub Pages で一覧表示
- 温度・湿度の簡易グラフ表示

## 構成

- `scripts/poll-meters.js`
  - SwitchBot API から各センサの現在値を取得
- `scripts/build-pages-data.js`
  - `latest.json` / `history.jsonl` を生成
- `web/index.html`
  - GitHub Pages で表示する画面
- `.github/workflows/publish-pages.yml`
  - 5分ごとにデータ更新と Pages デプロイを実行

## 必要な Secrets

GitHub repository secrets に以下を設定します。

- `SWITCHBOT_TOKEN`
- `SWITCHBOT_SECRET`

## ローカル実行

```bash
npm install
npm run build:pages
```

生成物は out/ に出力されます。

## GitHub Pages

GitHub Pages の公開元は GitHub Actions を使います。
workflow 実行後、out/ の内容が Pages にデプロイされます。

## 注意

- schedule 実行は GitHub Actions の仕様上、多少遅延することがあります
- history.jsonl は GitHub Pages 上の前回データを引き継いで再生成しています
- SwitchBot API の認証情報は .env や GitHub Secrets で管理し、リポジトリには含めません

## ライセンス

個人利用想定
