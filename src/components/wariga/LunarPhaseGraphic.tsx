import type { SakaInfo } from "@/lib/wariga";

export function LunarPhaseGraphic({ saka }: { saka: SakaInfo }) {
  const waxing = saka.phase === "PENANGGAL";
  const phase = waxing ? "Penanggal" : "Pangelong";
  const progress = (waxing ? saka.day : 15 - saka.day) / 15;
  const terminator = Math.cos(Math.PI * progress);
  const illuminated = `M 36 15 A 21 21 0 0 1 36 57 A ${Math.abs(terminator) * 21} 21 0 0 ${terminator < 0 ? 1 : 0} 36 15 Z`;

  return (
    <div className="dashboard-lunar">
      <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true" focusable="false">
        <circle cx="36" cy="36" r="36" fill="var(--bg-elevated)" />
        <circle cx="36" cy="36" r="29" fill="none" stroke="var(--border-subtle)" />
        <circle cx="36" cy="36" r="21" fill="var(--bg-canvas)" stroke="var(--text-secondary)" />
        {progress === 1 && <circle cx="36" cy="36" r="21" fill="var(--accent-gold)" />}
        {progress > 0 && progress < 1 && (
          <path d={illuminated} fill="var(--accent-gold)" transform={waxing ? undefined : "translate(72 0) scale(-1 1)"} />
        )}
      </svg>
      <div>
        <p className="wariga-date-label">Sasih</p>
        <p className="dashboard-sasih">{saka.sasihName} <span>· Saka {saka.year}</span></p>
        <p className="wariga-muted">{phase} {saka.day}{saka.isPurnama ? " · Purnama" : saka.isTilem ? " · Tilem" : ""}</p>
      </div>
    </div>
  );
}
