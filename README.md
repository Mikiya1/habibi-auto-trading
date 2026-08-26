# Habibi Auto Trading

Next.js site for Habibi Auto Trading, backed by Supabase (inventory & inquiries) and EmailJS (contact notifications).

## Development
```
npm install
npm run dev
```

## Structure
- `app/page.tsx` — Home
- `app/stock` — Vehicle inventory list & detail
- `app/parts` — Parts inventory list & detail
- `app/about` — Company page
- `app/admin` — Admin panel (passcode: see app/admin/page.tsx)
- `app/lib/data.ts` — Supabase data layer (cars, parts, inquiries)
- `app/lib/lang.tsx` — Bilingual (JA/EN) toggle context
- `app/keirin` — 競輪 分析・予測 (personal-use analysis tool, unrelated to the auto-trading business; not linked from the public nav). See below.

## Keirin analysis & prediction (`app/keirin`)

個人利用の競輪データ分析・予測ツール。出走表データ（勝率・脚質・ライン構成・ギア比など）から
独自スコアリングで予測順位を算出する。**結果を保証するものではなく、車券購入は自己責任・
余裕資金の範囲で行うこと。**

- `app/keirin/lib/types.ts` — `Race` / `RacerEntry` / `Prediction` の型定義
- `app/keirin/lib/predict.ts` — 予測スコアリングロジック（基礎能力・直近成績・ライン・脚質・ギア比の重み付け合成、`predictRace()`）
- `app/keirin/lib/data.ts` — `app/keirin/data/*.json` からレースデータを読み込むデータ層
- `app/keirin/data/*.json` — レースデータ（1レース1ファイル）。同梱の `sample-*.json` は動作確認用のダミーデータ
- `app/keirin/page.tsx` / `app/keirin/[raceId]/page.tsx` — レース一覧・予測結果＋出走表の表示
- `scripts/keirin-scrape.mjs` — 出走表ページをスクレイピングして JSON を生成する雛形スクリプト。
  **このサンドボックス環境は競輪関連ドメインへのネットワークアクセスがブロックされているため、
  実サイトに対する動作検証ができていません。** 実際に使う前に対象サイトの HTML 構造を確認し、
  スクリプト内の `SELECTORS` を調整すること。利用規約・robots.txt の確認とアクセス間隔の配慮を忘れずに。
- `scripts/keirin-import-csv.mjs` — 手動作成/コピーした CSV から Race JSON を生成するインポーター（ネットワーク不要ですぐ使える）

```
# サンプルデータで動作確認
npm run dev
# → http://localhost:3000/keirin

# CSV からレースデータを取り込む
npm run keirin:import-csv -- ./race.csv <出力ID> <競輪場> <R番号> <日付> <グレード> <タイトル>

# スクレイパー（要セレクタ調整）
npm run keirin:scrape -- <出走表URL> <出力ID> <競輪場> <R番号> <日付> <グレード> <タイトル>
```
