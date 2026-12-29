import React, { useId, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface SatelliteOrbitVisualizationProps {
  /** Compact variant for concept hero illustration; detailed variant adds legend & caption */
  variant?: 'hero' | 'figure';
}

export const SatelliteOrbitVisualization: React.FC<SatelliteOrbitVisualizationProps> = ({
  variant = 'figure',
}) => {
  const [paused, setPaused] = useState(false);
  const uid = useId().replace(/:/g, '');
  const titleId = `orbit-title-${uid}`;
  const descId = `orbit-desc-${uid}`;
  const spaceGlowId = `orbit-space-${uid}`;
  const earthBodyId = `orbit-earth-${uid}`;
  const earthAtmoId = `orbit-atmo-${uid}`;

  return (
    <figure
      className={variant === 'hero' ? 'orbit-hero-frame' : 'scientific-figure'}
      aria-label="Earth, GPS satellite orbital path, and radio timing signal travelling toward a ground receiver"
    >
      <div className="orbit-svg-wrap">
        <svg
          className={`orbit-svg${paused ? ' is-paused' : ''}`}
          viewBox="0 0 600 320"
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
        >
          <title id={titleId}>GPS Satellite Orbit and Timing Signal</title>
          <desc id={descId}>
            Diagram showing Earth at center, a dashed medium-Earth orbital path, a GPS satellite
            carrying an atomic clock, and radio timing pulses traveling toward a receiver on
            Earth&apos;s surface.
          </desc>

          <defs>
            <radialGradient id={spaceGlowId} cx="46%" cy="56%" r="52%">
              <stop offset="0%" stopColor="#61C8E8" stopOpacity="0.14" />
              <stop offset="55%" stopColor="#9B8CFF" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#080B12" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={earthBodyId} cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#264C78" />
              <stop offset="58%" stopColor="#162A48" />
              <stop offset="100%" stopColor="#0B1324" />
            </radialGradient>
            <radialGradient id={earthAtmoId} cx="50%" cy="50%" r="50%">
              <stop offset="72%" stopColor="#61C8E8" stopOpacity="0" />
              <stop offset="92%" stopColor="#61C8E8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#61C8E8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="600" height="320" fill="#080B12" />
          <rect width="600" height="320" fill={`url(#${spaceGlowId})`} />

          {/* Subtle reference star dots */}
          <g fill="#C5CCDB" opacity="0.35">
            <circle cx="62" cy="54" r="1.2" />
            <circle cx="142" cy="36" r="1" />
            <circle cx="510" cy="48" r="1.3" />
            <circle cx="546" cy="138" r="1" />
            <circle cx="88" cy="264" r="1.1" />
            <circle cx="520" cy="272" r="1.2" />
            <circle cx="38" cy="176" r="0.9" />
          </g>

          {/* Outer reference orbital ring (MEO ~20,200 km) */}
          <ellipse
            cx="286"
            cy="172"
            rx="214"
            ry="116"
            transform="rotate(-14 286 172)"
            fill="none"
            stroke="#333E54"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Faint gravity-well contour ring */}
          <circle
            cx="286"
            cy="172"
            r="102"
            fill="none"
            stroke="#9B8CFF"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="2 5"
          />

          {/* Atmosphere halo */}
          <circle cx="286" cy="172" r="78" fill="url(#earthAtmo)" />

          {/* Earth globe */}
          <circle cx="286" cy="172" r="64" fill="url(#earthBody)" stroke="#61C8E8" strokeOpacity="0.45" strokeWidth="1.25" />

          {/* Subtle stylized meridian & latitude lines (abstract scientific globe) */}
          <g fill="none" stroke="#61C8E8" strokeOpacity="0.18" strokeWidth="1">
            <ellipse cx="286" cy="172" rx="64" ry="20" />
            <ellipse cx="286" cy="172" rx="28" ry="64" />
            <line x1="222" y1="172" x2="350" y2="172" />
          </g>

          {/* Receiver marker on Earth's surface */}
          <circle cx="328" cy="134" r="10" fill="#62C6A5" fillOpacity="0.18" />
          <circle cx="328" cy="134" r="4.5" fill="#62C6A5" stroke="#080B12" strokeWidth="1.5" />

          {/* Radio timing signal path from satellite to receiver */}
          <line
            x1="446"
            y1="82"
            x2="332"
            y2="132"
            stroke="#61C8E8"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            className="orbit-signal-beam"
          />

          {/* Concentric radio pulse arcs near satellite */}
          <g fill="none" stroke="#61C8E8" strokeWidth="1.2" opacity="0.55" className="orbit-signal-pulse">
            <path d="M428 78 A22 22 0 0 0 436 96" />
            <path d="M416 74 A36 36 0 0 0 429 102" opacity="0.55" />
          </g>

          {/* GPS Satellite */}
          <g transform="translate(454, 78) rotate(-22)">
            {/* Solar wings */}
            <rect x="-28" y="-5" width="18" height="10" rx="1.5" fill="#141C2B" stroke="#61C8E8" strokeWidth="1.2" />
            <line x1="-22" y1="-5" x2="-22" y2="5" stroke="#61C8E8" strokeOpacity="0.5" strokeWidth="1" />
            <line x1="-16" y1="-5" x2="-16" y2="5" stroke="#61C8E8" strokeOpacity="0.5" strokeWidth="1" />
            <rect x="10" y="-5" width="18" height="10" rx="1.5" fill="#141C2B" stroke="#61C8E8" strokeWidth="1.2" />
            <line x1="16" y1="-5" x2="16" y2="5" stroke="#61C8E8" strokeOpacity="0.5" strokeWidth="1" />
            <line x1="22" y1="-5" x2="22" y2="5" stroke="#61C8E8" strokeOpacity="0.5" strokeWidth="1" />
            {/* Bus */}
            <rect x="-8" y="-8" width="16" height="16" rx="3" fill="#9B8CFF" stroke="#F3F3F8" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2.2" fill="#080B12" />
          </g>

          {/* Subtle velocity tangent arrow */}
          <g stroke="#E8B66D" strokeWidth="1.5" fill="none">
            <path d="M474 62 L506 49" />
            <path d="M498 48 L507 49 L502 56" />
          </g>

          {/* Labels (readable at mobile widths) */}
          <g fontFamily="IBM Plex Mono, monospace" fontSize="10.5">
            <text x="454" y="42" fill="#F3F3F8" textAnchor="middle">GPS satellite</text>
            <text x="502" y="74" fill="#E8B66D" textAnchor="start">v ≈ 3.87 km/s</text>

            <text x="394" y="132" fill="#61C8E8">timing signal</text>
            <text x="342" y="156" fill="#62C6A5">receiver</text>

            <text x="286" y="176" fill="#F3F3F8" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="13" fontWeight="600">
              Earth
            </text>
            <text x="286" y="193" fill="#929BAD" textAnchor="middle" fontSize="9.5">
              surface reference
            </text>

            <text x="116" y="114" fill="#9B8CFF" textAnchor="middle">weaker gravity</text>
            <text x="116" y="128" fill="#929BAD" textAnchor="middle" fontSize="9.5">~20,200 km alt.</text>

            <text x="286" y="294" fill="#929BAD" textAnchor="middle" fontSize="10">
              Representative medium-Earth orbit (not to scale)
            </text>
          </g>
        </svg>
      </div>

      {variant === 'figure' && (
        <figcaption className="scientific-figure-footer">
          <div className="orbit-legend" aria-label="Diagram legend">
            <span className="orbit-legend-item">
              <span className="orbit-swatch" style={{ background: '#9B8CFF' }} aria-hidden="true" />
              GR: weaker gravity (+45 μs/day)
            </span>
            <span className="orbit-legend-item">
              <span className="orbit-swatch" style={{ background: '#E8B66D' }} aria-hidden="true" />
              SR: orbital motion (−7 μs/day)
            </span>
            <span className="orbit-legend-item">
              <span className="orbit-swatch" style={{ background: '#61C8E8' }} aria-hidden="true" />
              Radio timing pulse (~c)
            </span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm no-print"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        </figcaption>
      )}
    </figure>
  );
};
