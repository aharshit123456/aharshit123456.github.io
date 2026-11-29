'use client';

import { useState, useEffect } from 'react';

type Table = {
  id: string;
  name: string;
  tag: string;
  src: string;
};

const TABLES: Table[] = [
  { id: 'sabzi', name: 'Sabzi Market Run', tag: 'CB350 · Bengaluru street dash', src: '/arcade/sabzi-run/index.html' },
  { id: 'banzai', name: 'Banzai Run', tag: 'Williams 1988 replica · Banzai Hill', src: '/arcade/banzai-run/index.html' },
  { id: 'harley', name: 'Harley-Davidson', tag: 'Milwaukee Iron · V-Twin · the Strip', src: '/arcade/harley-run/index.html' },
];

type Hud = { score: number; balls: number; state: string };

const STATUS: Record<string, string> = {
  ready: 'Press ⏎ or tap to start',
  launch: 'Hold & release to launch',
  play: '',
  drain: 'Ball lost…',
  over: 'Game Over',
};

export default function PinballArcade() {
  const [active, setActive] = useState<string>(TABLES[0].id);
  const [hud, setHud] = useState<Hud>({ score: 0, balls: 3, state: 'ready' });
  const table = TABLES.find((t) => t.id === active) ?? TABLES[0];

  // live HUD from the game iframe (postMessage)
  useEffect(() => {
    setHud({ score: 0, balls: 3, state: 'ready' }); // reset when switching tables
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (d && d.__pb) {
        setHud({ score: d.score ?? 0, balls: d.balls ?? 3, state: d.state ?? 'play' });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [active]);

  const ballNo = hud.state === 'over' ? '—' : Math.min(3, Math.max(1, 3 - hud.balls + 1));
  const status = STATUS[hud.state] ?? '';

  return (
    <div className="pinball-arcade">
      <div className="pinball-tabs">
        {TABLES.map((t) => (
          <button
            key={t.id}
            className={`pinball-tab ${t.id === active ? 'active' : ''}`}
            onClick={() => setActive(t.id)}
            title={t.tag}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="pinball-play">
        <div className="pinball-stage">
          <iframe
            key={table.id}
            src={table.src}
            title={table.name}
            className="pinball-frame"
            scrolling="no"
            tabIndex={0}
          />
        </div>

        {/* Space-Cadet-style side panel — shown in fullscreen, fills the gutter */}
        <aside className="pinball-sidepanel">
          <div className="pb-marquee">
            <span className="pb-marquee-sub">PINBALL</span>
            <strong className="pb-marquee-name">{table.name}</strong>
            <span className="pb-marquee-tag">{table.tag}</span>
          </div>

          <div className="pb-ballrow">
            <span className="pb-ball-label">BALL</span>
            <span className="pb-ball-num">{ballNo}</span>
          </div>

          <div className="pb-score">
            <span className="pb-score-label">SCORE</span>
            <span className="pb-score-val">{hud.score.toLocaleString('en-IN')}</span>
          </div>

          <div className={`pb-status ${status ? 'on' : ''}`}>{status || '— in play —'}</div>

          <div className="pb-tables">
            {TABLES.map((t) => (
              <button
                key={t.id}
                className={`pb-table-btn ${t.id === active ? 'active' : ''}`}
                onClick={() => setActive(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div className="pb-controls">
            <span><kbd>←</kbd><kbd>→</kbd> flippers</span>
            <span><kbd>Space</kbd> plunger</span>
          </div>
        </aside>
      </div>

      <div className="pinball-caption">{table.name} — {table.tag}</div>
    </div>
  );
}
