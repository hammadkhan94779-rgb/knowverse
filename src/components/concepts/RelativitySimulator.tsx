import React, { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import {
  ALTITUDE_MAX_KM,
  ALTITUDE_MIN_KM,
  DEFAULT_GPS_INPUT,
  RELATIVITY_PRESETS,
  VELOCITY_MAX_KM_S,
  VELOCITY_MIN_KM_S,
  calculateRelativityOffset,
  formatSignedMicros,
} from '../../lib/science/relativity';

export const RelativitySimulator: React.FC = () => {
  const [altitudeKm, setAltitudeKm] = useState<number>(DEFAULT_GPS_INPUT.altitudeKm);
  const [velocityKmS, setVelocityKmS] = useState<number>(DEFAULT_GPS_INPUT.velocityKmS);

  const result = useMemo(
    () => calculateRelativityOffset({ altitudeKm, velocityKmS }),
    [altitudeKm, velocityKmS],
  );

  const handleReset = () => {
    setAltitudeKm(DEFAULT_GPS_INPUT.altitudeKm);
    setVelocityKmS(DEFAULT_GPS_INPUT.velocityKmS);
  };

  // Scale bars symmetrically around 0 using a generous ceiling so presets compare clearly
  const maxAbsBar = 60;
  const barWidthPct = (val: number) => `${Math.min(100, (Math.abs(val) / maxAbsBar) * 100)}%`;

  return (
    <section
      id="simulator"
      className="relativity-simulator"
      aria-labelledby="simulator-heading"
    >
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="mono-meta" style={{ color: 'var(--secondary)' }}>
            Interactive Educational Model
          </span>
          <h2 id="simulator-heading" style={{ marginTop: '0.35rem', fontSize: '1.35rem' }}>
            Explore gravitational &amp; velocity time dilation
          </h2>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm no-print"
          onClick={handleReset}
          id="sim-reset-btn"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset to GPS example
        </button>
      </div>

      <p className="muted-text" style={{ fontSize: '0.92rem', marginTop: '0.5rem' }}>
        Adjust orbital altitude and speed relative to a stationary clock on Earth&apos;s surface.
        Positive values mean the orbiting clock ticks faster; negative values mean it ticks slower.
      </p>

      {/* Preset buttons */}
      <div className="sim-presets no-print" role="group" aria-label="Orbital presets">
        {RELATIVITY_PRESETS.map((preset) => {
          const isActive =
            Math.abs(altitudeKm - preset.altitudeKm) < 1 &&
            Math.abs(velocityKmS - preset.velocityKmS) < 0.005;
          return (
            <button
              key={preset.id}
              type="button"
              id={`sim-preset-${preset.id}`}
              className={`sim-preset-btn${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => {
                setAltitudeKm(preset.altitudeKm);
                setVelocityKmS(preset.velocityKmS);
              }}
              title={preset.description}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="sim-controls-grid">
        <div className="sim-control">
          <div className="row-between">
            <label htmlFor="sim-altitude-range" className="sim-label">
              Altitude above Earth&apos;s surface
            </label>
            <output
              htmlFor="sim-altitude-range"
              className="sim-readout tabular-nums"
              id="sim-altitude-output"
            >
              {altitudeKm.toLocaleString('en-US')} km
            </output>
          </div>
          <input
            id="sim-altitude-range"
            type="range"
            className="sim-range"
            min={ALTITUDE_MIN_KM}
            max={ALTITUDE_MAX_KM}
            step={100}
            value={altitudeKm}
            onChange={(e) => setAltitudeKm(Number(e.target.value))}
          />
          <div className="row-between mono-meta" style={{ fontSize: '0.68rem' }}>
            <span>0 km (surface)</span>
            <span>GPS ≈ 20,200 km</span>
            <span>40,000 km</span>
          </div>
        </div>

        <div className="sim-control">
          <div className="row-between">
            <label htmlFor="sim-velocity-range" className="sim-label">
              Orbital speed (relative to Earth)
            </label>
            <output
              htmlFor="sim-velocity-range"
              className="sim-readout tabular-nums"
              id="sim-velocity-output"
            >
              {velocityKmS.toFixed(3)} km/s
            </output>
          </div>
          <input
            id="sim-velocity-range"
            type="range"
            className="sim-range"
            min={VELOCITY_MIN_KM_S}
            max={VELOCITY_MAX_KM_S}
            step={0.05}
            value={velocityKmS}
            onChange={(e) => setVelocityKmS(Number(e.target.value))}
          />
          <div className="row-between mono-meta" style={{ fontSize: '0.68rem' }}>
            <span>0 km/s</span>
            <span>GPS ≈ 3.874 km/s</span>
            <span>12 km/s</span>
          </div>
        </div>
      </div>

      {/* Outputs */}
      <div className="sim-outputs-grid" aria-live="polite">
        <div className="sim-metric">
          <span className="mono-meta" style={{ color: '#9B8CFF' }}>
            General relativity
          </span>
          <div className="sim-metric-value tabular-nums" id="sim-gr-value">
            {formatSignedMicros(result.grUsPerDay)}{' '}
            <span className="sim-unit">μs/day</span>
          </div>
          <p className="sim-metric-note">Weaker gravity speeds clock up</p>
          <div className="sim-bar-track" aria-hidden="true">
            <div
              className="sim-bar-fill"
              style={{ width: barWidthPct(result.grUsPerDay), background: '#9B8CFF' }}
            />
          </div>
        </div>

        <div className="sim-metric">
          <span className="mono-meta" style={{ color: '#E8B66D' }}>
            Special relativity
          </span>
          <div className="sim-metric-value tabular-nums" id="sim-sr-value">
            {formatSignedMicros(result.srUsPerDay)}{' '}
            <span className="sim-unit">μs/day</span>
          </div>
          <p className="sim-metric-note">Motion slows clock down</p>
          <div className="sim-bar-track" aria-hidden="true">
            <div
              className="sim-bar-fill"
              style={{ width: barWidthPct(result.srUsPerDay), background: '#E8B66D' }}
            />
          </div>
        </div>

        <div className="sim-metric sim-metric--net">
          <span className="mono-meta" style={{ color: 'var(--secondary)' }}>
            Combined net (approx.)
          </span>
          <div className="sim-metric-value tabular-nums" id="sim-net-value">
            {formatSignedMicros(result.netUsPerDay)}{' '}
            <span className="sim-unit">μs/day</span>
          </div>
          <p className="sim-metric-note">
            {Math.abs(result.netUsPerDay) < 0.01
              ? 'Matches Earth-surface rate'
              : result.runsFaster
                ? `Faster than surface (~${result.equivalentDriftKmPerDay.toFixed(1)} km/day light drift)`
                : `Slower than surface (~${result.equivalentDriftKmPerDay.toFixed(1)} km/day light drift)`}
          </p>
          <div className="sim-bar-track" aria-hidden="true">
            <div
              className="sim-bar-fill"
              style={{
                width: barWidthPct(result.netUsPerDay),
                background: result.runsFaster ? 'var(--secondary)' : 'var(--warning)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Methodology & Scientific Safeguards */}
      <details className="sim-methodology">
        <summary>
          <span>Equations, reference frame &amp; approximations</span>
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <div className="sim-methodology-body">
          <p>
            This educational calculator uses a simplified weak-field model around a non-rotating,
            spherically symmetric Earth (<code>R = 6,371 km</code>,{' '}
            <code>GM = 3.986004418 × 10¹⁴ m³/s²</code>, <code>c = 299,792,458 m/s</code>):
          </p>
          <ul>
            <li>
              <strong>General relativity (gravitational):</strong>{' '}
              <code>Δτ/τ ≈ (GM / c²) × (1/R − 1/(R + h))</code>
            </li>
            <li>
              <strong>Special relativity (velocity):</strong>{' '}
              <code>Δτ/τ = √(1 − v²/c²) − 1</code>
            </li>
            <li>
              <strong>Combined offset:</strong> sum of the two contributions multiplied by{' '}
              <code>86,400 × 10⁶ μs/day</code>.
            </li>
          </ul>
          <p className="muted-text">
            <strong>Scientific safeguard:</strong> Real GPS timing also accounts for Earth&apos;s
            oblateness (J₂), rotation/Sagnac effects, orbital eccentricity, atmospheric signal
            delays, and receiver clock error. Use this model to build intuition—not as an
            operational orbit-determination tool.
          </p>
        </div>
      </details>
    </section>
  );
};
