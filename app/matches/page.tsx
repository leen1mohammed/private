"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import MatchCard from "@/components/MatchCard";
import { MatchStatus, Match } from "@/types/match";

type Filter = "ALL" | MatchStatus;

export default function MatchesPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [onlySaudi, setOnlySaudi] = useState(false); // ✅ فلتر فرق السعودية
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const tabMap: Record<MatchStatus, "live" | "upcoming" | "past"> = {
      LIVE: "live",
      UPCOMING: "upcoming",
      FINISHED: "past",
    };

    const tab = filter === "ALL" ? "upcoming" : tabMap[filter as MatchStatus];

    setLoading(true);
    setErrorMsg(null);

    // ✅ يرسل sa=1 إذا فقط فرق السعودية
    fetch(`/api/matches?tab=${tab}&sa=${onlySaudi ? "1" : "0"}&size=30`)
      .then(async (r) => {
        const json = await r.json().catch(() => null);

        if (!r.ok) {
          const msg = json?.error || "Failed to fetch matches";
          throw new Error(msg);
        }

        return json;
      })
      .then((json) => {
        const list = Array.isArray(json?.data) ? json.data : [];
        setMatches(list);
      })
      .catch((e) => {
        console.error("Matches UI fetch error:", e);
        setErrorMsg(e instanceof Error ? e.message : "Unknown error");
        setMatches([]);
      })
      .finally(() => setLoading(false));
  }, [filter, onlySaudi]); // ✅ مهم

  return (
    <main className="min-h-screen bg-[#061125] text-white">
      <Navbar />

      <div className="max-w-[1100px] mx-auto px-6 mt-10">
        {/* TABS */}
        <div className="flex gap-4 mb-6 justify-center">
          {[
            { id: "FINISHED", label: "السابقة" },
            { id: "LIVE", label: "الآن" },
            { id: "UPCOMING", label: "القادمة" },
          ].map((tab) => {
            const active = filter === (tab.id as any);

            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className="
                  px-8 py-3
                  rounded-[30px]
                  border-[1.4px] border-[#B37FEB]
                  text-[16px] font-bold font-[Cairo]
                  text-white
                  transition-all duration-300
                  shadow-[0_2px_2px_#000,0_0_16px_rgba(146,84,222,0.32)]
                "
                style={{
                  background: active
                    ? "linear-gradient(319deg, rgba(255,255,255,0.80) 11.46%, rgba(255,255,255,0.80) 34.44%, rgba(255,255,255,0.00) 66.52%, rgba(255,255,255,0.80) 94.3%, rgba(255,255,255,0.80) 94.31%), #12082A"
                    : "#12082A",
                  backgroundBlendMode: "soft-light, normal",
                  opacity: active ? 0.95 : 0.6,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ✅ SAUDI FILTER TOGGLE */}
        <div className="flex justify-center mb-10">
  <button
    onClick={() => setOnlySaudi((v) => !v)}
    className="
      px-4 py-1.5          /* أصغر */
      rounded-full
      border border-[#B37FEB]
      text-[12px]          /* خط أصغر */
      font-bold font-[Cairo]
      text-white
      transition-all duration-300
      shadow-[0_2px_2px_#000,0_0_12px_rgba(146,84,222,0.25)]
    "
    style={{
      background: onlySaudi
        ? "linear-gradient(319deg, rgba(255,255,255,0.80) 11.46%, rgba(255,255,255,0.80) 34.44%, rgba(255,255,255,0.00) 66.52%, rgba(255,255,255,0.80) 94.3%, rgba(255,255,255,0.80) 94.31%), #12082A"
        : "#12082A",
      backgroundBlendMode: "soft-light, normal",
      opacity: onlySaudi ? 0.95 : 0.6,
    }}
  >
    {onlySaudi ? " فرق سعودية" : "فرق سعودية"}
  </button>
</div>


        {/* ERROR */}
        {errorMsg && (
          <div className="text-center text-red-400 mb-6">{errorMsg}</div>
        )}

        {/* CONTENT */}
        {loading ? (
          <div className="text-center opacity-70">جاري تحميل المباريات...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 place-items-center">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !errorMsg && matches.length === 0 && (
          <div className="text-center opacity-60 mt-10">
            {onlySaudi
              ? "لا توجد مباريات لفرق السعودية حاليًا."
              : "لا توجد مباريات مطابقة حاليًا."}
          </div>
        )}
      </div>
    </main>
  );
}
