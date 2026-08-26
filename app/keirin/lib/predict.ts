import type { RacerEntry, Prediction, PredictionBreakdown } from "./types";

// Weights are tunable — these reflect common keirin handicapping heuristics
// (基礎能力・直近成績・ライン・脚質・ギア比) but are NOT a guarantee of results.
const WEIGHTS = {
  base: 0.35,
  form: 0.25,
  line: 0.2,
  style: 0.12,
  gear: 0.08,
};

function scoreBase(e: RacerEntry): number {
  // 勝率・2連対率・3連対率を重み付けして 0-100 目安のスコアに
  return e.winRate * 3 + e.top2Rate * 1.5 + e.top3Rate * 1.0;
}

function scoreForm(e: RacerEntry): number {
  const results = e.recentResults;
  if (results.length === 0) return 0;
  // 直近ほど重みを大きく (最新レースが配列の末尾)
  let weightedSum = 0;
  let weightTotal = 0;
  results.forEach((finish, i) => {
    const weight = i + 1; // 古い→新しいで 1,2,3...
    // 着順は小さいほど良い。1着=満点として 9着以下で 0 に近づく
    const points = Math.max(0, 9 - finish);
    weightedSum += points * weight;
    weightTotal += weight;
  });
  return (weightedSum / weightTotal) * 10; // 0-80 目安
}

function scoreLine(e: RacerEntry, entries: RacerEntry[]): number {
  const lineSize = entries.filter((x) => x.lineGroup === e.lineGroup).length;
  if (lineSize <= 1) return 10; // 単騎はライン恩恵なし
  // ラインの人数が多いほど有利。先頭 (lineOrder=1) は先行有利、
  // 2番手は番手差しの恩恵を受けやすい
  const sizeBonus = Math.min(lineSize, 4) * 12;
  const orderBonus = e.lineOrder === 1 ? 15 : e.lineOrder === 2 ? 20 : 5;
  return sizeBonus + orderBonus;
}

function scoreStyle(e: RacerEntry): number {
  // 脚質とライン内順番の相性
  if (e.style === "逃げ" && e.lineOrder === 1) return 30;
  if (e.style === "追い込み" && e.lineOrder >= 2) return 28;
  if (e.style === "両") return 20;
  return 10;
}

function scoreGear(e: RacerEntry, entries: RacerEntry[]): number {
  const avgGear = entries.reduce((s, x) => s + x.gearRatio, 0) / entries.length;
  const diff = e.gearRatio - avgGear;
  // 平均よりやや高いギアは終盤の伸びに寄与しやすいが、高すぎると出足が鈍る想定
  if (diff > 0 && diff <= 0.1) return 20;
  if (diff > 0.1) return 8;
  if (diff < 0) return 12;
  return 15;
}

function normalize(values: number[]): number[] {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  return values.map((v) => ((v - min) / range) * 100);
}

export function predictRace(entries: RacerEntry[]): Prediction[] {
  const breakdowns: PredictionBreakdown[] = entries.map((e) => ({
    base: scoreBase(e),
    form: scoreForm(e),
    line: scoreLine(e, entries),
    style: scoreStyle(e),
    gear: scoreGear(e, entries),
  }));

  const rawScores = breakdowns.map(
    (b) =>
      b.base * WEIGHTS.base +
      b.form * WEIGHTS.form +
      b.line * WEIGHTS.line +
      b.style * WEIGHTS.style +
      b.gear * WEIGHTS.gear
  );
  const normalized = normalize(rawScores);

  const predictions: Prediction[] = entries.map((e, i) => ({
    carNumber: e.carNumber,
    name: e.name,
    score: Math.round(normalized[i] * 10) / 10,
    rank: 0,
    breakdown: breakdowns[i],
  }));

  predictions.sort((a, b) => b.score - a.score);
  predictions.forEach((p, i) => (p.rank = i + 1));
  return predictions;
}
