import Link from "next/link";
import { listRaces } from "./lib/data";

export const metadata = {
  title: "競輪 分析・予測 | Habibi Auto Trading",
};

export default function KeirinListPage() {
  const races = listRaces();

  return (
    <div className="pageWrap dark">
      <div className="pageHead" style={{ padding: 0, marginBottom: 40 }}>
        <b className="eyebrow">KEIRIN ANALYSIS</b>
        <h1>競輪 分析・予測</h1>
        <p className="desc">
          出走表データから独自スコアリングで予測順位を算出する個人利用の分析ツールです。
          結果を保証するものではありません。購入は自己責任・余裕資金の範囲で。
        </p>
      </div>

      {races.length === 0 ? (
        <p className="desc">
          レースデータがまだありません。<code>app/keirin/data/</code> に
          JSON形式のレースデータを追加してください。
        </p>
      ) : (
        <div className="kr-raceList">
          {races.map((race) => (
            <Link key={race.id} href={`/keirin/${race.id}`} className="kr-raceCard">
              <span className="kr-raceGrade">{race.grade}</span>
              <h3>
                {race.venue} {race.raceNumber}R
              </h3>
              <p>{race.title}</p>
              <span className="kr-raceDate">{race.date}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
