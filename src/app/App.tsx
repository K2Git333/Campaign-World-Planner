/* src/app/App.tsx */
import React, { useState } from 'react';
import * as Data from './components/data';

const squareSize = 56;

const statusLabel = (s: string | undefined) => {
  if (s === 'completed') return 'X';
  if (s === 'visited') return '👁️';
  return '';
};

const restLabel = (r: string | null | undefined) => {
  if (r === 'short_rest') return '🔥';
  if (r === 'long_rest') return '🔥🔥';
  return '';
};

const themeBadge = (t: string | undefined) => {
  if (!t || t === 'none') return '';
  if (t === 'mark') return 'M';
  if (t === 'john') return 'J';
  if (t === 'dragon') return 'D';
  return '•';
};

const cycleStatus = (current?: string) => {
  if (current === 'unviewed') return 'visited';
  if (current === 'visited') return 'completed';
  return 'unviewed';
};

const cycleRest = (current?: string | null) => {
  if (!current) return 'short_rest';
  if (current === 'short_rest') return 'long_rest';
  return null;
};

const cycleTheme = (current?: string) => {
  if (!current || current === 'none') return 'mark';
  if (current === 'mark') return 'john';
  if (current === 'john') return 'dragon';
  return 'none';
};

const App = () => {
  const [, setTick] = useState(0);
  const refresh = () => setTick(t => t + 1);

  const cells = Data.GRID_CELLS;

  const SQUARES = React.useMemo(
    () => Object.fromEntries((Data.data || []).map((d: any) => [d.code, d])),
    [Data.data]
  );

  return (
    <div style={{ padding: 16 }}>
      <h1>Campaign World Planner — Map</h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(9, ' + squareSize + 'px)',
          gap: 6,
          marginTop: 12,
        }}
      >
        {cells.map((code) => {
          const sq = SQUARES[code] || {};
          const isCenter = sq?.isCenter;
          const bg = isCenter ? '#b5651d' : '#f3f4f6';
          const border = '#94a3b8';

          return (
            <div
              key={code}
              onClick={() => {
                const next = cycleRest(sq?.restMarking);
                Data.setRestMarking(code, next as any);
                refresh();
              }}
              onDoubleClick={() => {
                const next = cycleStatus(sq?.areaStatus);
                Data.setAreaStatus(code, next as any);
                refresh();
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                const next = cycleTheme(sq?.theme);
                Data.setSquareTheme(code, next as any);
                refresh();
              }}
              style={{
                width: squareSize,
                height: squareSize,
                background: bg,
                border: `1px solid ${border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                fontSize: 12,
                textAlign: 'center',
                padding: 4,
                boxSizing: 'border-box',
                userSelect: 'none',
                cursor: 'pointer',
              }}
              title={`${code}${sq?.areaTitle ? ' — ' + sq.areaTitle : ''}`}
            >
              <div style={{ zIndex: 2 }}>
                {sq?.areaStatus === 'unviewed' ? (
                  <div style={{ fontWeight: 700 }}>{sq?.abbreviation ?? code}</div>
                ) : (
                  <>
                    <div style={{ fontWeight: 700 }}>{sq?.abbreviation ?? code}</div>
                    {sq?.areaTitle ? <div style={{ fontSize: 10 }}>{sq.areaTitle}</div> : null}
                  </>
                )}
              </div>

              {sq?.areaStatus ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 4,
                    left: 4,
                    fontSize: 14,
                    color: sq.areaStatus === 'completed' ? 'red' : '#111',
                  }}
                >
                  {statusLabel(sq.areaStatus)}
                </div>
              ) : null}

              {sq?.restMarking ? (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    fontSize: sq.restMarking === 'long_rest' ? 14 : 10,
                  }}
                >
                  {restLabel(sq.restMarking)}
                </div>
              ) : null}

              {sq?.theme && sq.theme !== 'none' ? (
                <div
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: 'rgba(255,255,255,0.8)',
                    borderRadius: 4,
                    padding: '0 4px',
                    fontSize: 10,
                  }}
                >
                  {themeBadge(sq.theme)}
                </div>
              ) : null}

              {isCenter ? (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: '40%',
                    transform: 'translateY(-50%)',
                    fontWeight: 700,
                    fontSize: 12,
                  }}
                >
                  Cornucopia
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 12, fontSize: 13 }}>
        <div><strong>Controls</strong></div>
        <div>Click a square to cycle rest marking (short → long → none).</div>
        <div>Double-click a square to cycle area status (unviewed → visited → completed).</div>
        <div>Right-click a square to cycle theme (none → mark → john → dragon → none).</div>
        <div style={{ marginTop: 8 }}>These changes persist in localStorage.</div>
      </div>
    </div>
  );
};

export default App;
