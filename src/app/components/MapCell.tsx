import React from "react";
import {
  MapEntry,
  REGION_PALETTE,
  THEMES,
  EXPLORATION_DEFS,
  hasContent,
  chainFor,
} from "./data";

interface Props {
  id: string;
  cssBase: string;
  data: MapEntry;
  isSwapFirst: boolean;
  isSwapSecond: boolean;
  isDragOver: boolean;
  isDragSource: boolean;
  isSearchMatch: boolean;
  isSearchDimmed: boolean;
  onClick: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
}

const COVER_LABELS: Record<string, string> = {
  none: "0 Cover",
  half: "½ Cover",
  three_quarters: "¾ Cover",
};

export function MapCell({
  id, cssBase, data,
  isSwapFirst, isDragOver, isDragSource,
  isSearchMatch, isSearchDimmed,
  onClick, onDragStart, onDragEnd, onDragOver, onDragLeave, onDrop,
}: Props) {
  const filled = hasContent(data);
  const chain = filled ? chainFor(id) : undefined;
  const theme = data.theme ? THEMES[data.theme] : undefined;
  const expDef = EXPLORATION_DEFS[data.explorationState ?? "not_viewed"];

  // ── Border palette blending ────────────────────────────────────────
  // Helper: blend two hex colors via RGB averaging
  const blendHex = (a: string, b: string): string => {
    const toRgb = (c: string) => {
      const hex = c.replace('#', '');
      const full = hex.length === 3 ? hex.split('').map(ch => ch + ch).join('') : hex;
      return [0, 2, 4].map(i => parseInt(full.substr(i, 2), 16));
    };
    const [r1, g1, b1] = toRgb(a);
    const [r2, g2, b2] = toRgb(b);
    return `#${[Math.round((r1 + r2) / 2), Math.round((g1 + g2) / 2), Math.round((b1 + b2) / 2)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
  };

  // Determine blended palette for border cells
  const getBorderPalette = (): typeof REGION_PALETTE[string] | undefined => {
    let a: keyof typeof REGION_PALETTE, b: keyof typeof REGION_PALETTE;
    switch (data.region) {
      case "North Border": a = "iw"; b = "vm"; break;
      case "South Border": a = "gp"; b = "dd"; break;
      case "West Border":  a = "iw"; b = "gp"; break;
      case "East Border":  a = "vm"; b = "dd"; break;
      default: return undefined;
    }
    const pa = REGION_PALETTE[a];
    const pb = REGION_PALETTE[b];
    return {
      bg: blendHex(pa.bg, pb.bg),
      border: blendHex(pa.border, pb.border),
      text: blendHex(pa.text, pb.text),
      accent: blendHex(pa.accent, pb.accent),
    };
  };

  const borderPalette = getBorderPalette();
  const pal = borderPalette ?? REGION_PALETTE[cssBase] ?? REGION_PALETTE["border"];

  // ── Border colors ──────────────────────────────────────────────────
  // Priority: swap > dragover > search > exploration > theme > chain > border-blend > region
  let borderColor: string;
  let boxShadow = "none";

  if (isSwapFirst) {
    borderColor = "#f0c040";
    boxShadow = "0 0 0 2px #f0c040, 0 0 12px #f0c04066";
  } else if (isDragOver) {
    borderColor = "#3fb950";
    boxShadow = "0 0 0 2px #3fb950, 0 0 14px #3fb95055";
  } else if (isSearchMatch) {
    borderColor = "#fbbf24";
    boxShadow = "0 0 0 2px #fbbf24, 0 0 12px #fbbf2455";
  } else if (data.explorationState === "in_progress") {
    borderColor = expDef.borderColor;
    boxShadow = `0 0 0 2px ${expDef.borderColor}, 0 0 14px ${expDef.glowColor}`;
  } else if (data.explorationState === "completed") {
    borderColor = expDef.borderColor;
    boxShadow = `0 0 0 2px ${expDef.borderColor}, 0 0 12px ${expDef.glowColor}`;
  } else if (theme?.borderColor) {
    borderColor = theme.borderColor;
    boxShadow = `0 0 8px ${theme.glowColor}`;
  } else if (chain) {
    borderColor = chain.color + "88";
  } else if (filled) {
    borderColor = pal.border;
  } else {
    borderColor = "rgba(255,255,255,0.04)";
  }

  const opacity = isDragSource ? 0.35 : isSearchDimmed ? 0.18 : 1;

  // ── Background ─────────────────────────────────────────────────────
  const hasImage = !!data.imageUrl;

  // ── "Viewed" state: image + name only, no code ─────────────────────
  const isViewed = data.explorationState === "viewed";
  const isNotViewed = data.explorationState === "not_viewed";

  // Tooltip
  const tooltip = [
    `${id} [${expDef.label}]`,
    data.name,
    data.type && `[${data.type}]`,
    data.description?.slice(0, 140) + (data.description?.length > 140 ? "…" : ""),
  ].filter(Boolean).join("\n");

  // Top stripe colour: theme override > chain
  const stripeColor = theme?.stripColor || chain?.color || null;

  return (
    <div
      draggable
      onClick={onClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      title={tooltip}
      style={{
        width: "100%",
        aspectRatio: "1",
        background: hasImage ? "transparent" : pal.bg,
        backgroundImage: hasImage ? `url(${data.imageUrl})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        border: `1.5px solid ${borderColor}`,
        boxShadow,
        borderRadius: 5,
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "3px 2px 2px",
        position: "relative",
        overflow: "hidden",
        opacity,
        transition: "border-color 0.12s, box-shadow 0.12s, opacity 0.12s, transform 0.1s",
        userSelect: "none",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "scale(1.07)";
        el.style.zIndex = "30";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "scale(1)";
        el.style.zIndex = "1";
      }}
    >
      {/* Image overlay for readability */}
      {hasImage && (
        <div style={{
          position: "absolute", inset: 0,
          background: isViewed
            ? "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.7) 100%)"
            : "rgba(0,0,0,0.55)",
          borderRadius: 3,
        }} />
      )}

      {/* Pulsing ring for in_progress */}
      {data.explorationState === "in_progress" && (
        <div style={{
          position: "absolute", inset: -1,
          borderRadius: 5,
          border: "2px solid #fbbf24",
          animation: "pulseRing 2s ease-in-out infinite",
          pointerEvents: "none",
        }} />
      )}

      {/* Top colour stripe: theme or chain */}
      {stripeColor && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 3,
          background: stripeColor,
          borderRadius: "4px 4px 0 0",
          zIndex: 2,
        }} />
      )}

      {/* Content dot (filled indicator) — not shown in "viewed" or "not_viewed" */}
      {filled && !isViewed && !isNotViewed && (
        <div style={{
          position: "absolute",
          top: stripeColor ? 6 : 3,
          right: 3,
          width: 6, height: 6,
          borderRadius: "50%",
          background: theme?.accentColor || pal.accent,
          boxShadow: `0 0 5px ${theme?.accentColor || pal.accent}88`,
          zIndex: 3,
        }} />
      )}

      {/* Exploration state badge (top-left for in_progress / completed) */}
      {(data.explorationState === "in_progress" || data.explorationState === "completed") && (
        <div style={{
          position: "absolute",
          top: 3, left: 3,
          fontSize: 8,
          lineHeight: 1,
          color: expDef.borderColor,
          zIndex: 4,
          textShadow: "0 0 4px rgba(0,0,0,0.8)",
        }}>
          {expDef.icon}
        </div>
      )}

      {/* Resting location indicator */}
      {data.isRestingLocation && (
        <div style={{
          position: "absolute",
          bottom: 2, left: 2,
          display: "flex",
          alignItems: "center",
          gap: 2,
          zIndex: 4,
        }}>
          <span style={{ fontSize: 7, lineHeight: 1, color: "#a3e635" }}>🏕</span>
          {data.coverType && data.coverType !== "none" && (
            <span style={{
              fontSize: 6.5, lineHeight: 1,
              color: "#a3e635",
              background: "rgba(0,0,0,0.65)",
              padding: "0 2px",
              borderRadius: 2,
              fontWeight: 700,
            }}>
              {COVER_LABELS[data.coverType]}
            </span>
          )}
        </div>
      )}

      {/* Rest type campfire overlay */}
      {data.restType === "short" && (
        <div style={{
          position: "absolute",
          bottom: 2, right: 2,
          fontSize: 9,
          lineHeight: 1,
          zIndex: 4,
          textShadow: "0 0 4px rgba(255,140,0,0.8)",
        }}>
          🔥
        </div>
      )}
      {data.restType === "long" && (
        <div style={{
          position: "absolute",
          bottom: 1, right: 1,
          fontSize: 13,
          lineHeight: 1,
          zIndex: 4,
          textShadow: "0 0 8px rgba(255,160,0,0.9), 0 0 4px rgba(255,200,0,0.6)",
        }}>
          🔥
        </div>
      )}

      {/* Cell content — not_viewed shows ID only; all others show ID + name */}
      {isNotViewed ? (
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{
            fontSize: 9, lineHeight: 1,
            color: hasImage ? "#ddd" : pal.text,
            opacity: hasImage ? 0.8 : 0.55,
            letterSpacing: "0.3px",
            textShadow: hasImage ? "0 1px 3px rgba(0,0,0,0.9)" : "none",
          }}>
            {id}
          </div>
        </div>
      ) : (
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          {/* ID label */}
          <div style={{
            fontSize: 9, lineHeight: 1,
            color: hasImage ? "#ddd" : pal.text,
            opacity: hasImage ? 0.8 : 0.55,
            marginBottom: data.name ? 2 : 0,
            letterSpacing: "0.3px",
            textShadow: hasImage ? "0 1px 3px rgba(0,0,0,0.9)" : "none",
          }}>
            {id}
          </div>
          {/* Name */}
          {data.name && (
            <div style={{
              fontSize: 9, fontWeight: 700, lineHeight: 1.2,
              color: hasImage ? "#ffffff" : pal.text,
              textAlign: "center",
              maxWidth: "100%",
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              textShadow: hasImage ? "0 1px 4px rgba(0,0,0,0.9)" : "none",
            }}>
              {data.name}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CORNUCOPIA  (center landmark cell)
// ─────────────────────────────────────────────────────────────────────────────

export function CornucopiaCell({ onClick }: { onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: "100%",
        aspectRatio: "1",
        background: "radial-gradient(ellipse at center, #1a1208 0%, #080808 100%)",
        border: "1.5px solid #3d2e0a",
        borderRadius: 5,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "default",
        position: "relative",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      {/* Subtle radial shimmer */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, rgba(212,160,23,0.08) 0%, transparent 70%)",
      }} />
      <div style={{ fontSize: 12, lineHeight: 1, marginBottom: 2 }}>🏺</div>
      <div style={{
        fontSize: 6.5,
        fontWeight: 800,
        color: "#a07828",
        letterSpacing: 0.6,
        textTransform: "uppercase",
        textAlign: "center",
        lineHeight: 1.2,
      }}>
        Cornucopia
      </div>
    </div>
  );
}
