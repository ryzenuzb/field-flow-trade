import { Sprout, ScanLine, Leaf } from "lucide-react";

/** Decorative illustration only: no simulated readings or live data. */
export default function AgriculturalScene() {
  return (
    <div className="hero-scene" aria-hidden="true">
      <div className="field-orbit" /><div className="field-orbit" />
      <svg className="field-model" viewBox="0 0 600 510" fill="none">
        <defs>
          <linearGradient id="field-top" x1="100" y1="80" x2="450" y2="400" gradientUnits="userSpaceOnUse"><stop stopColor="hsl(var(--accent))" /><stop offset="1" stopColor="hsl(var(--primary-light))" /></linearGradient>
          <linearGradient id="field-side" x1="300" y1="250" x2="300" y2="470" gradientUnits="userSpaceOnUse"><stop stopColor="hsl(var(--primary-light))" /><stop offset="1" stopColor="hsl(var(--primary-dark))" /></linearGradient>
          <linearGradient id="leaf-light"><stop stopColor="hsl(var(--accent))" /><stop offset="1" stopColor="hsl(var(--primary-light))" /></linearGradient>
        </defs>
        <path d="M65 240L300 112L535 240V298L300 432L65 298Z" fill="url(#field-side)" />
        <path d="M65 240L300 112L535 240L300 374Z" fill="url(#field-top)" />
        <path d="M300 374V432M65 278L300 412L535 278" stroke="hsl(var(--accent))" strokeOpacity=".3" />
        {[0,1,2,3,4,5].map(row => (
          <g key={row} transform={`translate(${105+row*34} ${233-row*18})`}>
            <path d="M0 0L209 118" stroke="hsl(var(--primary))" strokeWidth="15" strokeLinecap="round" opacity=".2" />
            {[0,1,2,3,4,5].map(col => (
              <g key={col} transform={`translate(${col*35} ${col*20})`}>
                <path d="M0 0V-34" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" />
                <path d="M0-16C-20-17-24-32-20-38C-5-38 1-28 0-16Z" fill="hsl(var(--primary-light))" />
                <path d="M0-25C1-46 14-54 22-51C24-34 10-24 0-25Z" fill="url(#leaf-light)" />
              </g>
            ))}
          </g>
        ))}
        <path d="M65 240L300 112L535 240L300 374Z" stroke="hsl(var(--accent))" strokeWidth="2" />
        <path d="M250 101L300 75L350 101M300 75V42" stroke="hsl(var(--primary-light))" strokeWidth="2" strokeDasharray="5 7" />
        <circle cx="300" cy="35" r="9" fill="hsl(var(--accent))" stroke="hsl(var(--primary-light))" strokeWidth="2" />
      </svg>
      <div className="scene-label left-0 top-[20%]"><span className="rounded-xl bg-secondary p-2 text-primary"><Sprout size={20} /></span><div><strong>Tabiat va texnologiya</strong><span>Birgalikda o‘sish</span></div></div>
      <div className="scene-label bottom-[12%] right-0"><span className="rounded-xl bg-accent p-2 text-accent-foreground"><ScanLine size={20} /></span><div><strong>Aqlli dehqonchilik</strong><span>AI bilan yangi imkoniyatlar</span></div></div>
      <Leaf className="absolute right-[9%] top-[14%] text-primary/30" size={30} />
    </div>
  );
}