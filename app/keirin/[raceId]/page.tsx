import { notFound } from "next/navigation";
import Link from "next/link";
import { getRace } from "../lib/data";
import { predictRace } from "../lib/predict";

export default async function KeirinRaceDetailPage({
  params,
}: {
  params: Promise<{ raceId: string }>;
}) {
  const { raceId } = await params;
  const race = getRace(raceId);
  if (!race) notFound();

  const predictions = predictRace(race.entries);
  const entryByCarNumber = new Map(race.entries.map((e) => [e.carNumber, e]));

  return (
    <div className="pageWrap dark">
      <Link href="/keirin" className="kr-back">
        ← レース一覧
      </Link>
      <div className="pageHead" style={{ padding: 0, marginBottom: 30 }}>
        <b className="eyebrow">{race.grade}</b>
        <h1>
          {race.venue} {race.raceNumber}R
        </h1>
        <p className="desc">
          {race.title} ／ {race.date}
        </p>
      </div>

      <h2 className="kr-sectionTitle">予測順位</h2>
      <table className="kr-table">
        <thead>
          <tr>
            <th>予測</th>
            <th>車番</th>
            <th>選手名</th>
            <th>スコア</th>
            <th>内訳（基礎/直近/ライン/脚質/ギア）</th>
          </tr>
        </thead>
        <tbody>
          {predictions.map((p) => (
            <tr key={p.carNumber}>
              <td className="kr-rank">{p.rank}</td>
              <td>{p.carNumber}</td>
              <td>{p.name}</td>
              <td className="kr-score">{p.score.toFixed(1)}</td>
              <td className="kr-breakdown">
                {p.breakdown.base.toFixed(0)} / {p.breakdown.form.toFixed(0)} /{" "}
                {p.breakdown.line.toFixed(0)} / {p.breakdown.style.toFixed(0)} /{" "}
                {p.breakdown.gear.toFixed(0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="kr-sectionTitle">出走表</h2>
      <table className="kr-table">
        <thead>
          <tr>
            <th>車番</th>
            <th>選手名</th>
            <th>登録地</th>
            <th>級班</th>
            <th>脚質</th>
            <th>ライン</th>
            <th>勝率</th>
            <th>2連対率</th>
            <th>3連対率</th>
            <th>ギア比</th>
            <th>直近成績</th>
          </tr>
        </thead>
        <tbody>
          {[...race.entries]
            .sort((a, b) => a.carNumber - b.carNumber)
            .map((e) => (
              <tr key={e.carNumber}>
                <td>{e.carNumber}</td>
                <td>{entryByCarNumber.get(e.carNumber)?.name}</td>
                <td>{e.prefecture}</td>
                <td>{e.classGrade}</td>
                <td>{e.style}</td>
                <td>{e.lineGroup}-{e.lineOrder}</td>
                <td>{e.winRate.toFixed(1)}%</td>
                <td>{e.top2Rate.toFixed(1)}%</td>
                <td>{e.top3Rate.toFixed(1)}%</td>
                <td>{e.gearRatio.toFixed(2)}</td>
                <td>{e.recentResults.join("-")}</td>
              </tr>
            ))}
        </tbody>
      </table>

      <p className="kr-disclaimer">
        ※本予測は過去データに基づく参考情報であり、レース結果を保証するものではありません。
        車券の購入は自己責任・余裕資金の範囲で行ってください。
      </p>
    </div>
  );
}
