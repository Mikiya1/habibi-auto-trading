import fs from "node:fs";
import path from "node:path";
import type { Race } from "./types";

// レースデータは app/keirin/data/*.json に1レース1ファイルで置く。
// scripts/keirin-scrape.mjs で取得したデータ、または手動作成のダミーデータを想定。
const DATA_DIR = path.join(process.cwd(), "app/keirin/data");

export function listRaces(): Race[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
  const races = files.map(
    (f) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), "utf-8")) as Race
  );
  return races.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getRace(id: string): Race | undefined {
  return listRaces().find((r) => r.id === id);
}
