// 競輪 (Keirin) analysis & prediction data model

export type RunningStyle = "逃げ" | "両" | "追い込み";

export type RacerEntry = {
  carNumber: number; // 車番 1-9
  name: string;
  prefecture: string; // 登録地
  age: number;
  classGrade: string; // 級班: S級S班 / S級1班 / S級2班 / A級1班 / A級2班 / A級3班
  winRate: number; // 勝率 (%)
  top2Rate: number; // 2連対率 (%)
  top3Rate: number; // 3連対率 (%)
  style: RunningStyle; // 脚質
  gearRatio: number; // ギア倍数 (development, e.g. 3.92)
  lineGroup: string; // ライン識別子 (同ラインは同じ文字, 単騎は carNumber を文字列化)
  lineOrder: number; // ライン内の順番 (1 = 先頭)
  recentResults: number[]; // 直近の着順 (古い→新しい順)
};

export type Race = {
  id: string;
  venue: string; // 競輪場
  date: string; // ISO date
  raceNumber: number;
  grade: string; // GP / G1 / G2 / G3 / F1 / F2 など
  title: string;
  entries: RacerEntry[];
};

export type PredictionBreakdown = {
  base: number; // 基礎能力 (勝率・連対率)
  form: number; // 直近成績
  line: number; // ライン優位性
  style: number; // 脚質適性
  gear: number; // ギア比補正
};

export type Prediction = {
  carNumber: number;
  name: string;
  score: number; // 0-100 に正規化された総合スコア
  rank: number; // 予測順位 (1 = 本命)
  breakdown: PredictionBreakdown;
};
