#!/usr/bin/env node
/**
 * 競輪 出走表スクレイパー (雛形)
 *
 * 重要: このリポジトリのサンドボックス環境は競輪関連ドメインへのネットワーク
 * アクセスがポリシーでブロックされているため、実際のページ構造を確認しながら
 * セレクタを検証することができていません。ここでは一般的なテーブル形式の
 * 出走表を想定した「読み替え可能な」パーサーの雛形を用意しています。
 * 実際に使う際は、対象ページの HTML を確認し、下記 SELECTORS を実ページに
 * 合わせて調整してから使ってください。
 *
 * 使い方:
 *   node scripts/keirin-scrape.mjs <出走表ページURL> <出力ID> [venue] [raceNumber] [date] [grade] [title]
 *
 * 出力: app/keirin/data/<出力ID>.json  (app/keirin/lib/types.ts の Race 型に準拠)
 *
 * マナー・注意事項:
 *   - 公式サイトの利用規約・robots.txt を必ず確認し、禁止されていないことを
 *     確認してから利用してください。
 *   - 個人の分析目的を超えた再配布・商用利用は行わないこと。
 *   - サーバー負荷をかけないよう、連続アクセス時は REQUEST_DELAY_MS 以上の
 *     間隔を空けること（本スクリプトは1レースずつ実行する前提）。
 */

import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const REQUEST_DELAY_MS = 3000;
const USER_AGENT = "keirin-analysis-personal-use/1.0 (+contact: repository owner)";

// ここを実際のページ構造に合わせて調整する。
// 各セレクタは cheerio (jQuery ライク API) で使う相対セレクタ。
const SELECTORS = {
  entryRow: "table.raceCardTable tbody tr", // 出走表テーブルの行
  carNumber: ".carNumber",
  name: ".racerName",
  prefecture: ".racerPrefecture",
  age: ".racerAge",
  classGrade: ".racerClass",
  winRate: ".winRate",
  top2Rate: ".top2Rate",
  top3Rate: ".top3Rate",
  style: ".racerStyle",
  gearRatio: ".gearRatio",
  lineGroup: ".lineGroup",
  lineOrder: ".lineOrder",
  recentResults: ".recentResults",
};

function toNumber(text, fallback = 0) {
  const n = parseFloat(String(text).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

function normalizeStyle(text) {
  const t = String(text).trim();
  if (t.includes("逃")) return "逃げ";
  if (t.includes("追")) return "追い込み";
  return "両";
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  return res.text();
}

async function parseRaceCard(html) {
  // cheerio は package.json に追加済み。動的 import で読み込む。
  const { load } = await import("cheerio");
  const $ = load(html);
  const entries = [];

  $(SELECTORS.entryRow).each((_, el) => {
    const row = $(el);
    const text = (sel) => row.find(sel).first().text().trim();

    entries.push({
      carNumber: toNumber(text(SELECTORS.carNumber)),
      name: text(SELECTORS.name) || "(不明)",
      prefecture: text(SELECTORS.prefecture),
      age: toNumber(text(SELECTORS.age)),
      classGrade: text(SELECTORS.classGrade),
      winRate: toNumber(text(SELECTORS.winRate)),
      top2Rate: toNumber(text(SELECTORS.top2Rate)),
      top3Rate: toNumber(text(SELECTORS.top3Rate)),
      style: normalizeStyle(text(SELECTORS.style)),
      gearRatio: toNumber(text(SELECTORS.gearRatio), 3.9),
      lineGroup: text(SELECTORS.lineGroup) || String(toNumber(text(SELECTORS.carNumber))),
      lineOrder: toNumber(text(SELECTORS.lineOrder), 1),
      recentResults: text(SELECTORS.recentResults)
        .split(/[,\s]+/)
        .filter(Boolean)
        .map((v) => toNumber(v)),
    });
  });

  return entries;
}

async function main() {
  const [url, outputId, venue = "不明", raceNumberRaw = "0", date = new Date().toISOString().slice(0, 10), grade = "F2", title = ""] =
    process.argv.slice(2);

  if (!url || !outputId) {
    console.error(
      "使い方: node scripts/keirin-scrape.mjs <出走表URL> <出力ID> [venue] [raceNumber] [date] [grade] [title]"
    );
    process.exit(1);
  }

  console.log(`[keirin-scrape] fetching ${url} ...`);
  const html = await fetchHtml(url);
  const entries = await parseRaceCard(html);

  if (entries.length === 0) {
    console.warn(
      "[keirin-scrape] 出走表の行が1件も取得できませんでした。SELECTORS を実ページに合わせて調整してください。"
    );
  }

  const race = {
    id: outputId,
    venue,
    date,
    raceNumber: toNumber(raceNumberRaw),
    grade,
    title: title || `${venue} ${raceNumberRaw}R`,
    entries,
  };

  const outDir = path.join(process.cwd(), "app/keirin/data");
  await mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${outputId}.json`);
  await writeFile(outPath, JSON.stringify(race, null, 2) + "\n", "utf-8");

  console.log(`[keirin-scrape] wrote ${outPath} (${entries.length} entries)`);
  console.log(`[keirin-scrape] 次のリクエストまで ${REQUEST_DELAY_MS}ms 以上空けてください。`);
}

main().catch((err) => {
  console.error("[keirin-scrape] エラー:", err.message);
  process.exit(1);
});
