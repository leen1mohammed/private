"use client";

import Image from "next/image";
import { Match } from "@/types/match";
import { GAME_ASSETS } from "@/lib/gameAssets";

export default function MatchCard({ match }: { match: Match }) {
  const [teamA, teamB] = match.teams;

  const gameAsset = GAME_ASSETS[match.game_type] ?? {
    title: match.game_type.toUpperCase(),
    header: "/games/default.png",
  };

  // ===== DATE & TIME FORMATTING =====
  const date = new Date(match.start_at);

  const formattedDate = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedTime = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="
        w-[440px] h-[330px]
        rounded-[30px]
        border-[1.4px] border-[#B37FEB]/90
        overflow-hidden
        bg-[#12082A]
        shadow-[0_2px_2px_#000,0_0_16px_rgba(146,84,222,0.32)]
        relative
      "
      style={{ opacity: 0.92 }}
    >
      {/* ===== HEADER (GAME IMAGE + TITLE) ===== */}
      <div className="relative w-full h-[110px] overflow-hidden rounded-t-[30px]">
        <Image
          src={gameAsset.header}
          alt={gameAsset.title}
          fill
          className="object-cover"
          priority
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

{/* GAME TITLE */}
<div className="absolute bottom-3 left-4">
  <div className="text-sm font-bold tracking-wide text-white text-right">
    {gameAsset.title}
  </div>
</div>


      </div>

      {/* ===== DIVIDER ===== */}
      <div className="px-6 mt-2">
        <div className="h-[1px] w-full bg-white/10" />
      </div>

      {/* ===== CONTENT ===== */}
      <div className="px-6 pt-6 flex flex-col items-center gap-6">
        {/* TEAMS ROW */}
        <div className="grid grid-cols-3 items-center w-full">
          <Team team={teamA} align="left" />

          {/* STATUS / ACTION */}
          <div className="flex justify-center">
            {match.status === "LIVE" && (
  match.stream_url ? (
    <a
      href={match.stream_url}
      target="_blank"
      rel="noopener noreferrer"
      className="w-[90px] h-[42px] rounded-[8px] bg-[#29FF64] text-black font-bold text-sm flex items-center justify-center"
    >
      تابع
    </a>
  ) : (
    <div className="w-[90px] h-[42px] rounded-[8px] bg-white/10 text-white/50 text-sm flex items-center justify-center">
      لا يوجد بث
    </div>
  )
)}


            {match.status === "FINISHED" && (
              <div className="text-white font-bold text-lg">
                {teamA.score} - {teamB.score}
              </div>
            )}

            {match.status === "UPCOMING" && (
              <div className="text-white/50 text-sm">قادم</div>
            )}
          </div>

          <Team team={teamB} align="right" />
        </div>

        {/* DATE & TIME */}
        <div className="text-white text-[16px] opacity-80">
          {formattedDate} • {formattedTime}
        </div>
      </div>
    </div>
  );
}

/* ===== TEAM COMPONENT ===== */
function Team({
  team,
  align,
}: {
  team: any;
  align: "left" | "right";
}) {
  return (
    <div
      className={`flex flex-col items-center gap-2 ${
        align === "left" ? "justify-self-start" : "justify-self-end"
      }`}
    >
      <Image
        src={team.logo_url}
        alt={team.name}
        width={48}
        height={48}
        unoptimized
      />
      <div className="w-[110px] text-center text-sm opacity-90">
        {team.name}
      </div>
    </div>
  );
}
