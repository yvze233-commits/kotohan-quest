"use client";

import type { GalWeather } from "@/data/galgameTypes";

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: ((i * 19 + 7) % 94) + 3,
  top: ((i * 23 + 11) % 75) + 4,
  delay: ((i * 0.73) % 5).toFixed(2),
  duration: (5.2 + (i % 5) * 1.15).toFixed(2),
  size: 8 + (i % 4) * 3,
}));

export function StageAtmosphere({ weather }: { weather: GalWeather }) {
  if (!weather || weather === "none") return null;

  if (weather === "sakura") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${Math.round(p.size * 0.65)}px`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
            className="gal-sakura absolute -top-6 rounded-[70%_30%_70%_30%] bg-gradient-to-br from-[#ffd1e8] via-[#ff9ec7] to-[#fff0f6] opacity-85 shadow-[0_0_8px_rgba(255,182,217,0.75)]"
          />
        ))}
      </div>
    );
  }

  if (weather === "rain") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.left}%`,
              animationDelay: `${(Number(p.delay) * 0.35).toFixed(2)}s`,
              animationDuration: `${(0.75 + (p.id % 4) * 0.14).toFixed(2)}s`,
            }}
            className="gal-rain absolute -top-12 h-14 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-[#bae6fd]/70 to-white/90"
          />
        ))}
      </div>
    );
  }

  if (weather === "sunset") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#f97316]/12 via-transparent to-[#fbbf24]/18" />
        {PARTICLES.slice(0, 12).map((p) => (
          <span
            key={p.id}
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size - 2}px`,
              height: `${p.size - 2}px`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
            className="gal-twinkle absolute rounded-full bg-[#fde68a]/80 blur-[1px]"
          />
        ))}
      </div>
    );
  }

  if (weather === "fireworks" || weather === "stars") {
    return (
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p) => {
          const colors =
            weather === "fireworks"
              ? ["bg-[#fde047]", "bg-[#7dd3fc]", "bg-[#f9a8d4]", "bg-white"]
              : ["bg-white", "bg-[#bae6fd]", "bg-[#e9d5ff]", "bg-[#fef08a]"];
          const color = colors[p.id % colors.length];
          return (
            <span
              key={p.id}
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${weather === "fireworks" ? 5 + (p.id % 4) * 2 : 3 + (p.id % 3) * 2}px`,
                height: `${weather === "fireworks" ? 5 + (p.id % 4) * 2 : 3 + (p.id % 3) * 2}px`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${(2.2 + (p.id % 4) * 0.7).toFixed(2)}s`,
              }}
              className={`gal-twinkle absolute rounded-full ${color} shadow-[0_0_10px_rgba(255,255,255,0.85)]`}
            />
          );
        })}
      </div>
    );
  }

  // sunbeam
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
      <div className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#fef08a]/20 blur-3xl" />
      {PARTICLES.slice(0, 10).map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size - 3}px`,
            height: `${p.size - 3}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
          className="gal-twinkle absolute rounded-full bg-white/75 blur-[0.5px]"
        />
      ))}
    </div>
  );
}
