"use client";

import { parseTime } from "@/lib/endurance";
import { decimal, isEn } from "@/lib/i18n";
import {
  ordinal,
  RANK_ZONES,
  rankForPoints,
  rankForValue,
  strength2026FromOneRms,
  topShare,
  type RankSet,
  type RankZone,
} from "@/lib/rank";
import Link from "next/link";
import { useState } from "react";

const COPY = isEn
  ? {
      sex: "Division",
      strengthTitle: "Strength zone",
      fromOneRm: "From my 1RMs",
      fromTotal: "My 2026 total",
      press: "Strict press 1RM (kg)",
      squat: "Back squat 1RM (kg)",
      deadlift: "Deadlift 1RM (kg)",
      total: "2026 Strength total (kg)",
      endurance: "Endurance zone (km)",
      metcon: "Metcon X (min:s)",
      example: "e.g.",
      fine: "Compared with the individual ATHX category in Paris and Marseille 2026. Strength: 1RM strict press + 3RM squat + 5RM deadlift, estimated from your 1RMs. Endurance: total distance of the 22-minute run and rower alternation. Metcon X: your 2026 time. Leave a zone empty to skip it.",
      title: "Your estimated place",
      overall: "Overall ranking",
      among: (athletes: number, label: string) => `out of ${athletes} ${label.toLowerCase()}, ATHX 2026 in France`,
      fillAll: "Fill in all three zones to get your overall place.",
      beyond: (rank: string) => `beyond ${rank}`,
      top: (share: number) => `top ${share}%`,
      bottom: (share: number) => `bottom ${share}%`,
      zones: { strength: "Strength zone", endurance: "Endurance zone", metcon: "Metcon X" } as Record<RankZone, string>,
      strengthTotal: "Strength total",
      weakest: "Where you lose the most places:",
      weakestLink: "Guide →",
      empty: "Enter at least one zone.",
    }
  : {
      sex: "Division",
      strengthTitle: "Strength zone",
      fromOneRm: "Depuis mes 1RM",
      fromTotal: "Mon total 2026",
      press: "1RM développé strict (kg)",
      squat: "1RM squat arrière (kg)",
      deadlift: "1RM soulevé de terre (kg)",
      total: "Total Strength 2026 (kg)",
      endurance: "Endurance zone (km)",
      metcon: "Metcon X (min:s)",
      example: "ex.",
      fine: "Comparaison avec la catégorie ATHX en individuel, à Paris et Marseille 2026. Force : 1RM développé strict + 3RM squat + 5RM soulevé de terre, estimés depuis vos 1RM. Endurance : distance totale des 22 minutes de course et rameur en alternance. Metcon X : votre temps 2026. Laissez une zone vide pour l'ignorer.",
      title: "Votre place estimée",
      overall: "Classement général",
      among: (athletes: number, label: string) => `sur ${athletes} ${label.toLowerCase()}, ATHX 2026 en France`,
      fillAll: "Remplissez les trois zones pour obtenir votre place au classement général.",
      beyond: (rank: string) => `au-delà de la ${rank} place`,
      top: (share: number) => `top ${share} %`,
      bottom: (share: number) => `${share} % derniers`,
      zones: { strength: "Strength zone", endurance: "Endurance zone", metcon: "Metcon X" } as Record<RankZone, string>,
      strengthTotal: "Total en force",
      weakest: "Là où vous perdez le plus de places :",
      weakestLink: "Guide →",
      empty: "Renseignez au moins une zone.",
    };

// "top 12 %" in the first half of the field, "5 % derniers" in the second half.
function share(rank: number, athletes: number) {
  const top = topShare(rank, athletes);
  if (top <= 50) return COPY.top(top);
  return COPY.bottom(Math.max(1, Math.ceil(((athletes - rank + 1) / athletes) * 100)));
}

function number(value: string) {
  const parsed = parseFloat(value.replace(",", "."));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export default function RankEstimator({ sets, guides }: { sets: RankSet[]; guides: Record<RankZone, string> }) {
  const [setId, setSetId] = useState(sets[0].id);
  const [mode, setMode] = useState<"oneRm" | "total">("oneRm");
  const [press, setPress] = useState("45");
  const [squat, setSquat] = useState("100");
  const [deadlift, setDeadlift] = useState("120");
  const [total, setTotal] = useState("");
  const [endurance, setEndurance] = useState("3,9");
  const [metcon, setMetcon] = useState("14:30");

  const set = sets.find((item) => item.id === setId) ?? sets[0];
  const feminine = set === sets[0];

  const oneRms = [number(press), number(squat), number(deadlift)];
  const strength =
    mode === "total"
      ? number(total)
      : oneRms.every((value) => value !== null)
        ? strength2026FromOneRms(oneRms[0]!, oneRms[1]!, oneRms[2]!)
        : null;
  const values: Record<RankZone, number | null> = {
    strength,
    endurance: number(endurance),
    metcon: parseTime(metcon),
  };

  const ranks = Object.fromEntries(
    RANK_ZONES.map((zone) => {
      const value = values[zone];
      return [zone, value === null ? null : rankForValue(zone, set.zones[zone], value, set.athletes)];
    }),
  ) as Record<RankZone, number | null>;
  const filled = RANK_ZONES.filter((zone) => ranks[zone] !== null);
  const complete = filled.length === 3;
  const points = complete ? RANK_ZONES.reduce((sum, zone) => sum + ranks[zone]!, 0) : null;
  const overall = points === null ? null : rankForPoints(set.overall, points);
  const lastKnown = set.overall.length ? Math.max(...set.overall.map(([, rank]) => rank)) : set.athletes;
  const weakest = filled.length >= 2 ? filled.reduce((worst, zone) => (ranks[zone]! > ranks[worst]! ? zone : worst)) : null;

  return (
    <div className="cta-grid">
      <div>
        <div className="unit-toggle" role="group" aria-label={COPY.sex}>
          {sets.map((item) => (
            <button
              type="button"
              key={item.id}
              className={item.id === set.id ? "active" : ""}
              aria-pressed={item.id === set.id}
              onClick={() => setSetId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <form onSubmit={(event) => event.preventDefault()}>
          <div className="preview-sub">{COPY.strengthTitle}</div>
          <div className="unit-toggle" role="group" aria-label={COPY.strengthTitle}>
            <button type="button" className={mode === "oneRm" ? "active" : ""} aria-pressed={mode === "oneRm"} onClick={() => setMode("oneRm")}>
              {COPY.fromOneRm}
            </button>
            <button type="button" className={mode === "total" ? "active" : ""} aria-pressed={mode === "total"} onClick={() => setMode("total")}>
              {COPY.fromTotal}
            </button>
          </div>
          {mode === "oneRm" ? (
            <>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="rank-press">{COPY.press}</label>
                  <input type="number" id="rank-press" min="0" step="2.5" inputMode="decimal" value={press} onChange={(event) => setPress(event.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="rank-squat">{COPY.squat}</label>
                  <input type="number" id="rank-squat" min="0" step="2.5" inputMode="decimal" value={squat} onChange={(event) => setSquat(event.target.value)} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="rank-deadlift">{COPY.deadlift}</label>
                <input type="number" id="rank-deadlift" min="0" step="2.5" inputMode="decimal" value={deadlift} onChange={(event) => setDeadlift(event.target.value)} />
              </div>
            </>
          ) : (
            <div className="field">
              <label htmlFor="rank-total">{COPY.total}</label>
              <input type="number" id="rank-total" min="0" step="5" inputMode="decimal" placeholder={`${COPY.example} 300`} value={total} onChange={(event) => setTotal(event.target.value)} />
            </div>
          )}
          <div className="field-row">
            <div className="field">
              <label htmlFor="rank-endurance">{COPY.endurance}</label>
              <input type="text" id="rank-endurance" inputMode="decimal" placeholder={`${COPY.example} ${decimal(4.2)}`} value={endurance} onChange={(event) => setEndurance(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="rank-metcon">{COPY.metcon}</label>
              <input type="text" id="rank-metcon" inputMode="numeric" placeholder={`${COPY.example} 13:30`} value={metcon} onChange={(event) => setMetcon(event.target.value)} />
            </div>
          </div>
        </form>
        <p className="fine">{COPY.fine}</p>
      </div>

      <div className="preview-card" aria-live="polite">
        <h2 className="h-card">{COPY.title}</h2>
        {filled.length === 0 ? (
          <div className="preview-empty">{COPY.empty}</div>
        ) : (
          <>
            <div className="big-num">
              {overall !== null ? `≈ ${ordinal(overall, feminine)}` : complete ? `> ${ordinal(lastKnown, feminine)}` : "—"}
            </div>
            <div className="preview-sub">
              {complete
                ? `${COPY.overall} · ${
                    overall !== null ? share(overall, set.athletes) : COPY.beyond(ordinal(lastKnown, feminine))
                  }, ${COPY.among(set.athletes, set.label)}`
                : COPY.fillAll}
            </div>
            {RANK_ZONES.map((zone) =>
              ranks[zone] === null ? null : (
                <div className="preview-row" key={zone}>
                  <span className="lift">
                    {COPY.zones[zone]}
                    {zone === "strength" && strength !== null ? ` · ${Math.round(strength / 5) * 5} kg` : ""}
                  </span>
                  <span className="val">
                    {ordinal(ranks[zone]!, feminine)} <small style={{ fontSize: 13 }}>({share(ranks[zone]!, set.athletes)})</small>
                  </span>
                </div>
              ),
            )}
            {weakest && (
              <div className="preview-row">
                <span className="lift">
                  {COPY.weakest} <strong>{COPY.zones[weakest]}</strong>
                </span>
                <Link href={guides[weakest]} style={{ fontSize: 14, color: "var(--signal)", whiteSpace: "nowrap", marginLeft: 12 }}>
                  {COPY.weakestLink}
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
