'use client';

import { useState, useEffect, useRef } from 'react';
import { BRAND } from '@/src/styles/brand';
import { type SharedRoute } from '@/src/components/features/simulator/Map';

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------
export interface RouteOption {
  label: string;
  emissionsG: number;
  isCurrent?: boolean;
  isEco?: boolean;
}

interface InsightsPanelProps {
  routes: RouteOption[];
  sharedRoute?: SharedRoute | null;
  allSharedRoutes?: { distanceKm: number; emissionsG: number; mode: string }[];
}

function normaliseModeLabel(mode: string): string {
  if (['SUBWAY', 'HEAVY_RAIL', 'COMMUTER_TRAIN', 'TRAM', 'TRANSIT'].includes(mode)) return 'MRT';
  if (mode === 'BUS') return 'Bus';
  if (mode === 'DRIVING' || mode.startsWith('DRIVING')) return 'Drive';
  if (mode === 'BICYCLING') return 'Cycle';
  if (mode === 'WALKING') return 'Walk';
  return 'MRT';
}

// ---------------------------------------------------------------------------
// GLOBAL KEYFRAMES — injected once
// ---------------------------------------------------------------------------
const KEYFRAMES = `
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes popIn {
  0%   { opacity: 0; transform: scale(0.88); }
  60%  { transform: scale(1.04); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}
`;

function useInjectKeyframes() {
  useEffect(() => {
    if (document.getElementById('eco-keyframes')) return;
    const el = document.createElement('style');
    el.id = 'eco-keyframes';
    el.textContent = KEYFRAMES;
    document.head.appendChild(el);
  }, []);
}

// ---------------------------------------------------------------------------
// ROLLING NUMBER HOOK
// ---------------------------------------------------------------------------
function useRollingNumber(target: number, duration = 1200, decimals = 0) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    fromRef.current = display;
    startRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = fromRef.current + (target - fromRef.current) * eased;
      setDisplay(parseFloat(current.toFixed(decimals)));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
      else setDisplay(target);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

// ---------------------------------------------------------------------------
// FLIP CARD
// ---------------------------------------------------------------------------
const CARD_HEIGHT = 172;

function FlipCard({
  front,
  back,
  noBorderRight,
  delay = 0,
}: {
  front: React.ReactNode;
  back: React.ReactNode;
  noBorderRight?: boolean;
  delay?: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60 + delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      style={{
        flex: 1,
        minWidth: 160,
        height: CARD_HEIGHT,
        borderRight: noBorderRight ? 'none' : `1px solid ${BRAND.border}`,
        perspective: '1000px',
        overflow: 'hidden',
        cursor: 'default',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transition: `opacity 0.4s ease ${delay}ms, transform 0.4s ease ${delay}ms`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* FRONT */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden' as const,
            padding: '18px 22px',
            display: 'flex',
            flexDirection: 'column' as const,
            background: BRAND.bg,
          }}
        >
          {front}
        </div>
        {/* BACK */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden' as const,
            transform: 'rotateY(180deg)',
            padding: '18px 22px',
            display: 'flex',
            flexDirection: 'column' as const,
            background: BRAND.surface,
            justifyContent: 'center',
          }}
        >
          {back}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CTA BACK FACE
// ---------------------------------------------------------------------------
function CtaBack({
  icon,
  headline,
  body,
  tag,
  tagColor,
}: {
  icon: string;
  headline: string;
  body: string;
  tag?: string;
  tagColor?: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
      <div style={{ fontSize: 20 }}>{icon}</div>
      {tag && (
        <div
          style={{
            display: 'inline-flex',
            alignSelf: 'flex-start',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase' as const,
            padding: '2px 8px',
            borderRadius: 20,
            background: tagColor ? `${tagColor}18` : BRAND.greenSoft,
            color: tagColor ?? BRAND.greenDark,
            border: `1px solid ${tagColor ? `${tagColor}44` : BRAND.green}`,
          }}
        >
          {tag}
        </div>
      )}
      <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.text, lineHeight: 1.35 }}>
        {headline}
      </div>
      <div style={{ fontSize: 11, color: BRAND.muted, lineHeight: 1.5 }}>{body}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
export function InsightsPanel({ routes = [], sharedRoute, allSharedRoutes }: InsightsPanelProps) {
  useInjectKeyframes();

  const animKey = sharedRoute
    ? `${sharedRoute.distanceKm}-${sharedRoute.emissionsG}-${sharedRoute.primaryMode}`
    : 'empty';

  const baseData = allSharedRoutes ?? [];

  const chartData = sharedRoute
    ? [
        ...baseData,
        {
          distanceKm: sharedRoute.distanceKm,
          emissionsG: sharedRoute.emissionsG,
          mode: normaliseModeLabel(sharedRoute.primaryMode),
        },
      ]
    : baseData;

  const totalStudents = chartData.length;
  const avgEmissions =
    totalStudents > 0
      ? Math.round(chartData.reduce((a, d) => a + d.emissionsG, 0) / totalStudents)
      : 0;
  const avgDistance =
    totalStudents > 0
      ? parseFloat((chartData.reduce((a, d) => a + d.distanceKm, 0) / totalStudents).toFixed(1))
      : 0;

  const modeCounts = (['MRT', 'Bus', 'Drive', 'Cycle', 'Walk'] as const)
    .map((m) => ({ m, n: chartData.filter((d) => d.mode === m).length }))
    .sort((a, b) => b.n - a.n);
  const topMode = modeCounts[0];

  const userEmissions = sharedRoute?.emissionsG ?? null;
  const userDistance = sharedRoute?.distanceKm ?? null;
  const userModeNorm = sharedRoute ? normaliseModeLabel(sharedRoute.primaryMode) : null;
  const isUserTopMode = userModeNorm === topMode.m;

  const percentile =
    userEmissions !== null && chartData.length > 0
      ? Math.round(
          (chartData.filter((d) => d.emissionsG < userEmissions).length / chartData.length) * 100,
        )
      : null;

  const rolledUserEm = useRollingNumber(userEmissions ?? 0, 1400, 0);
  const rolledAvgEm = useRollingNumber(avgEmissions, 1400, 0);
  const rolledUserDist = useRollingNumber(userDistance ?? 0, 1400, 1);
  const rolledAvgDist = useRollingNumber(avgDistance, 1400, 1);
  const rolledPct = useRollingNumber(percentile ?? 0, 1600, 0);

  const hasUser = !!sharedRoute;
  const emGood = hasUser && userEmissions! < avgEmissions;
  const greenestRec = (() => {
    const ecoMode = routes.find((r) => r.isEco);
    if (ecoMode) {
      return {
        label: ecoMode.label,
        emissionsG: ecoMode.emissionsG,
        mode: '',
        description: 'the most eco-friendly route',
      };
    }
    if (userDistance === null)
      return {
        label: 'Walk/Cycle',
        emissionsG: 0,
        mode: 'Walk',
        description: 'Active transport for zero emissions',
      };
    if (userDistance <= 3)
      return {
        label: 'Walking',
        emissionsG: 0,
        mode: 'Walk',
        description: 'Walk your route for zero emissions',
      };
    if (userDistance <= 8)
      return {
        label: 'Cycling',
        emissionsG: 0,
        mode: 'Cycle',
        description: 'Cycle your route for zero emissions',
      };
    return {
      label: 'MRT',
      emissionsG: Math.round(userDistance * 13),
      mode: 'MRT',
      description: 'Take the MRT for the lowest motorised emissions',
    };
  })();

  const p50Threshold = (() => {
    if (chartData.length === 0) return 300;
    const s = [...chartData].sort((a, b) => a.emissionsG - b.emissionsG);
    return s[Math.floor(s.length * 0.5)]?.emissionsG ?? 300;
  })();

  const isGreenMode = ['MRT', 'Cycle', 'Walk'].includes(userModeNorm ?? '');

  // ── Front faces ──────────────────────────────────────────────────────────
  const numStyle: React.CSSProperties = {
    fontSize: 34,
    fontWeight: 700,
    letterSpacing: '-1.5px',
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    marginBottom: 5,
    transition: 'color 0.5s',
  };
  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 700,
    color: BRAND.muted,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',
    marginBottom: 6,
  };
  const subStyle: React.CSSProperties = { fontSize: 12, color: BRAND.muted, lineHeight: 1.4 };

  const co2Front = (
    <>
      <div
        style={{
          ...numStyle,
          color: hasUser ? (emGood ? BRAND.greenDark : BRAND.text) : BRAND.border,
        }}
      >
        {hasUser ? `${Math.round(rolledUserEm)}g` : '—'}
      </div>
      <div style={labelStyle}>Your CO₂ / trip</div>
      <div style={subStyle}>
        Avg emissions: {Math.round(rolledAvgEm)}g
        {hasUser && (
          <span
            style={{ marginLeft: 6, fontWeight: 600, color: emGood ? BRAND.greenDark : '#d97706' }}
          >
            {emGood
              ? `you're ↓ ${avgEmissions - userEmissions!}g below avg`
              : `you're ↑ ${userEmissions! - avgEmissions}g above avg`}
          </span>
        )}
      </div>
    </>
  );

  const distFront = (
    <>
      <div style={{ ...numStyle, color: hasUser ? BRAND.text : BRAND.border }}>
        {hasUser ? `${rolledUserDist.toFixed(1)} km` : '—'}
      </div>
      <div style={labelStyle}>Your commute distance</div>
      <div style={subStyle}>Avg distance: {rolledAvgDist.toFixed(1)} km</div>
    </>
  );

  const modeFront = (
    <>
      <div
        style={{
          ...numStyle,
          color: hasUser ? (isUserTopMode ? BRAND.greenDark : BRAND.text) : BRAND.border,
        }}
      >
        {hasUser ? (userModeNorm ?? '—') : '—'}
      </div>
      <div style={labelStyle}>Your transport mode</div>
      <div style={subStyle}>Most common: {topMode.m}</div>
    </>
  );

  const pctFront = (
    <>
      <div
        style={{
          ...numStyle,
          color: hasUser ? (percentile! <= 50 ? BRAND.greenDark : BRAND.text) : BRAND.border,
        }}
      >
        {hasUser ? (
          <>
            {Math.round(rolledPct)}
            <span style={{ fontSize: 17, fontWeight: 600 }}>th</span>
          </>
        ) : (
          '—'
        )}
      </div>
      <div style={labelStyle}>Your CO₂ percentile</div>
      <div
        style={{
          ...subStyle,
          color: hasUser ? (percentile! <= 50 ? BRAND.greenDark : BRAND.muted) : BRAND.border,
        }}
      >
        {hasUser
          ? percentile! <= 10
            ? 'Top 10% — outstanding 🌟'
            : percentile! <= 25
              ? 'Top quartile — very green 🌿'
              : percentile! <= 50
                ? 'Better than half your peers'
                : percentile! <= 75
                  ? 'Room to improve'
                  : 'Try a greener mode'
          : 'Share your route to unlock'}
      </div>
    </>
  );

  // ── Back faces ────────────────────────────────────────────────────────────
  const co2Back = !hasUser ? (
    <CtaBack
      icon="🗺️"
      tag="Get started"
      headline="Compute your route to see your CO₂"
      body="Enter your origin and destination in the route planner above, then hit 'Compute my emissions' to unlock your personal stats."
    />
  ) : (
    <CtaBack
      icon="⚡"
      tag="Go Electric"
      headline="Choose electric transport options"
      body="Consider riding electric vehicles where possible. Singapore is already leading the way to electrify half of all public buses by 2030!"
    />
  );

  const distBack = !hasUser ? (
    <CtaBack
      icon="🕒"
      tag="Distance Tip"
      headline="Travel during off-peak hours"
      body="If you can't shorten your commute distance, try travelling during off-peak hours! Less congestion means fewer emissions from idling vehicles."
    />
  ) : (
    <CtaBack
      icon="🕒"
      tag="Distance Tip"
      headline="Travel during off-peak hours"
      body="If you can't shorten your commute distance, try travelling during off-peak hours! Less congestion means fewer emissions from idling vehicles."
    />
  );

  const modeBack = !hasUser ? (
    <CtaBack
      icon="🚌"
      tag="Did you know?"
      headline="Buses beat driving by a mile"
      body={`Taking a public bus emits roughly 3× less CO₂ per passenger than driving a petrol car alone. Try it out!`}
    />
  ) : isGreenMode ? (
    <CtaBack
      icon="✅"
      tag="Green choice"
      tagColor={BRAND.greenDark}
      headline={`${userModeNorm} is an excellent choice`}
      body="You're using one of the greenest modes available. Encourage a classmate to switch!"
    />
  ) : (
    <CtaBack
      icon="💡"
      tag="Switch & save"
      headline={`Try MRT instead`}
      body={
        userModeNorm === 'Drive'
          ? 'MRT commuters emit 9 times less CO₂ than drivers. Little switches make a big climate impact.'
          : 'MRT commuters emit 5 times less CO₂ than bus commuters. Little switches make a big climate impact.'
      }
    />
  );

  const pctBack = !hasUser ? (
    <CtaBack
      icon="📊"
      tag="Unlock insight"
      headline="Share your route to see your percentile"
      body='Hit "Share your route with us" in the route planner to see how you compare.'
    />
  ) : percentile! <= 25 ? (
    <CtaBack
      icon="🌟"
      tag="Top 25%"
      tagColor={BRAND.greenDark}
      headline="You're incredibly green!"
      body="Good job! Keep up the good work."
    />
  ) : percentile! <= 50 ? (
    <CtaBack
      icon="🎯"
      tag="Keep it up"
      tagColor={BRAND.greenDark}
      headline="You're in the greener half"
      body={`To reach the top 25%, aim for under ${Math.round(p50Threshold * 0.5)}g CO₂ per trip — cycling or walking if your distance allows.`}
    />
  ) : (
    <CtaBack
      icon="📉"
      tag="Reduce emissions"
      headline={`Why not try ${greenestRec.label}?`}
      body={
        greenestRec.mode === ''
          ? `Switch to ${greenestRec.label.toLowerCase()} to lower your carbon emissions to ${Math.round(greenestRec.emissionsG)}g CO₂`
          : `If you switch to ${greenestRec.mode} (${greenestRec.description}), your emissions would drop to ~${greenestRec.emissionsG}g, putting you in the greener 50%.`
      }
    />
  );

  return (
    <div
      style={{ fontFamily: "'Inter', 'DM Sans', 'Helvetica Neue', sans-serif", color: BRAND.text }}
    >
      <div
        style={{
          background: BRAND.bg,
          borderRadius: 12,
          border: `1px solid ${BRAND.border}`,
          overflow: 'hidden',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: `1px solid ${BRAND.border}`,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 600,
              color: BRAND.text,
              letterSpacing: '-0.2px',
            }}
          >
            How do I compare?
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: BRAND.muted }}>
            See how your commute stacks up against {totalStudents} other students
            {!hasUser && (
              <span style={{ color: BRAND.greenDark, fontWeight: 500 }}>
                {' '}
                · hover each card for tips
              </span>
            )}
          </p>
        </div>

        {/* Four flip cards in a fixed-height row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap' as const,
            alignItems: 'stretch',
            borderBottom: `1px solid ${BRAND.border}`,
          }}
        >
          <FlipCard key={`co2-${animKey}`} front={co2Front} back={co2Back} delay={0} />
          <FlipCard key={`dist-${animKey}`} front={distFront} back={distBack} delay={60} />
          <FlipCard key={`mode-${animKey}`} front={modeFront} back={modeBack} delay={120} />
          <FlipCard
            key={`pct-${animKey}`}
            front={pctFront}
            back={pctBack}
            delay={180}
            noBorderRight
          />
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '8px 24px',
            background: BRAND.surface,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <p style={{ margin: 0, fontSize: 11, color: BRAND.muted, opacity: 0.7 }}>
            * Powered by real commute data
          </p>
          <p style={{ margin: 0, fontSize: 11, color: BRAND.muted }}>
            Hover any card for personalised tips →
          </p>
        </div>
      </div>
    </div>
  );
}
