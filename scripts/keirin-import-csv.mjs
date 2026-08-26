#!/usr/bin/env node
/**
 * 競輪 出走表 CSV インポーター
 *
 * ネットワークスクレイピングが使えない環境向けに、手動で作成/コピーした
 * CSV から Race JSON (app/keirin/lib/types.ts) を生成する。
 *
 * CSV 列 (1行目はヘッダー、UTF-8):
 *   carNumber,name,prefecture,age,classGrade,winRate,top2Rate,top3Rate,style,gearRatio,lineGroup,lineOrder,recentResults
 *
 * recentResults は "3-2-1-4-1" のようにハイフン区切り (古い→新しい)。
 *
 * 使い方:
 *   node scripts/keirin-import-csv.mjs <CSVパス> <出力ID> <venue> <raceNumber> <date> <grade> <title>
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const row = {};
    header.forEach((h, i) => (row[h] = cols[i]));
    return row;
  });
}

function toEntry(row) {
  return {
    carNumber: Number(row.carNumber),
    name: row.name,
    prefecture: row.prefecture,
    age: Number(row.age),
    classGrade: row.classGrade,
    winRate: Number(row.winRate),
    top2Rate: Number(row.top2Rate),
    top3Rate: Number(row.top3Rate),
    style: row.style,
    gearRatio: Number(row.gearRatio),
    lineGroup: row.lineGroup,
    lineOrder: Number(row.lineOrder),
    recentResults: (row.recentResults || "")
      .split("-")
      .filter(Boolean)
      .map(Number),
  };
}

async function main() {
  const [csvPath, outputId, venue, raceNumberRaw, date, grade, title] = process.argv.slice(2);
  if (!csvPath || !outputId) {
    console.error(
      "使い方: node scripts/keirin-import-csv.mjs <CSVパス> <出力ID> [venue] [raceNumber] [date] [grade] [title]"
    );
    process.exit(1);
  }

  const csvText = await readFile(csvPath, "utf-8");
  const entries = parseCsv(csvText).map(toEntry);

  const race = {
    id: outputId,
    venue: venue || "不明",
    date: date || new Date().toISOString().slice(0, 10),
    raceNumber: Number(raceNumberRaw || 0),
    grade: grade || "F2",
    title: title || `${venue || ""} ${raceNumberRaw || ""}R`,
    entries,
  };

  const outDir = path.join(process.cwd(), "app/keirin/data");
  await mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${outputId}.json`);
  await writeFile(outPath, JSON.stringify(race, null, 2) + "\n", "utf-8");
  console.log(`[keirin-import-csv] wrote ${outPath} (${entries.length} entries)`);
}

main().catch((err) => {
  console.error("[keirin-import-csv] エラー:", err.message);
  process.exit(1);
});
