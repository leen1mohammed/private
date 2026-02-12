import { NextResponse } from "next/server";
interface FetchOptions {
  tab: "upcoming" | "past" | "live";
  pageSize: number;
  onlySaudi: boolean;
}

async function fetchAndTransformMatches(options: FetchOptions) {
  const { tab, pageSize, onlySaudi } = options;
  const token = process.env.PANDASCORE_API_KEY;

  if (!token) {
    throw new Error("Missing PANDASCORE_API_KEY");
  }

  let url = "";
  if (tab === "past") url = `https://api.pandascore.co/matches/past?sort=-begin_at&page[size]=${pageSize}`;
  else if (tab === "live") url = `https://api.pandascore.co/matches/running?page[size]=${pageSize}`;
  else url = `https://api.pandascore.co/matches/upcoming?sort=begin_at&page[size]=${pageSize}`;

 const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

const res = await fetch(url, {
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  },
  cache: "no-store",
  signal: controller.signal,
});

clearTimeout(timeoutId);

  if (!res.ok) {
    throw new Error(`PandaScore API error: ${res.status}`);
  }

  const data = await res.json();

  let filtered = data as any[];
  if (onlySaudi) {
    filtered = filtered.filter((match: any) =>
      (match.opponents || []).some((o: any) => 
        SAUDI_TEAM_SLUGS.has(o?.opponent?.slug)
      )
    );
  }
    // ✅ فلترة مباريات "الآن" بحيث تكون بدأت خلال آخر ساعتين فقط
  if (tab === "live") {
    const now = Date.now();
    const maxAgeMs = 2 * 60 * 60 * 1000; // ساعتين
    const futureGraceMs = 5 * 60 * 1000; // سماح 5 دقائق لو التوقيت قدّام شوي

    filtered = filtered.filter((m: any) => {
      // للأمان: نفضل begin_at لأنه وقت بداية المباراة الحقيقي
      const startStr = m?.begin_at ?? m?.scheduled_at;
      if (!startStr) return false;

      const start = new Date(startStr).getTime();
      if (Number.isNaN(start)) return false;

      // لا نعرض شي بعيد بالمستقبل
      if (start > now + futureGraceMs) return false;

      // لازم تكون بدأت خلال آخر ساعتين
      return now - start <= maxAgeMs;
    });
  }


  return filtered.map(toAppMatch);
}
const BASE = "https://api.pandascore.co";

const SAUDI_TEAM_SLUGS = new Set([
  "team-falcons",
  "twisted-minds",
  "geekay-esports",
  "r8-esports",
  "rule-one",
  "ex-gank-esports",
]);

type MatchStatus = "UPCOMING" | "LIVE" | "FINISHED" | "CANCELED";

function mapStatus(psStatus: string): MatchStatus {
  // PandaScore values غالبًا: "not_started", "running", "finished", "canceled"
  switch (psStatus) {
    case "running":
      return "LIVE";
    case "finished":
      return "FINISHED";
    case "canceled":
      return "CANCELED";
    default:
      return "UPCOMING";
  }
}

function mapGameType(ps: any) {
  // slug مثل: "valorant", "csgo", "league-of-legends"
  return ps?.videogame?.slug ?? "valorant";
}

function safeTeam(op: any) {
  const t = op?.opponent ?? {};
  return {
    id: String(t.id ?? ""),
    name: t.name ?? "TBD",
    logo_url: t.image_url ?? "https://placehold.co/100",
    score: 0,
  };
}

function toAppMatch(ps: any) {
  const opponents = ps?.opponents ?? [];
  const teamA = safeTeam(opponents?.[0]);
  const teamB = safeTeam(opponents?.[1]);

  // Scores: أحيانًا تكون في results، أحيانًا في winner/score حسب اللعبة
  // نخليها 0 إذا ما لقاها (خاصة upcoming)
  const results = ps?.results ?? [];
  if (results.length >= 2) {
    teamA.score = results?.[0]?.score ?? 0;
    teamB.score = results?.[1]?.score ?? 0;
  }

  const leagueName = ps?.league?.name ?? "";
  const tournamentName = ps?.tournament?.name ?? "";
  const tourFull = leagueName && tournamentName ? `${leagueName} | ${tournamentName}` : (tournamentName || leagueName);

  return {
    id: String(ps.id),
    status: mapStatus(ps.status),
    game_type: mapGameType(ps),
    start_at: ps.begin_at ?? ps.scheduled_at ?? new Date().toISOString(),
    tournament: {
      id: String(ps?.tournament?.id ?? ""),
      name: tourFull || "Tournament",
    },
    teams: [teamA, teamB] as any,
    best_of: ps.number_of_games ?? ps.best_of ?? undefined,
    stream_url: ps?.streams_list?.[0]?.raw_url ?? undefined,
  };
}
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tab = (searchParams.get("tab") || "upcoming") as "upcoming" | "past" | "live";
    const onlySaudi = searchParams.get("sa") === "1";
    const pageSize = Math.min(Number(searchParams.get("size") || "30"), 100);

    const matches = await fetchAndTransformMatches({
      tab,
      pageSize,
      onlySaudi,
    });

    return NextResponse.json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}