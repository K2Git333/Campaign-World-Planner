import { useState, useEffect, useCallback, useRef } from "react";
import {
  MapEntry,
  MapStore,
  GRID_CELLS,
  REGION_PALETTE,
  initializeChains,
  getChains,
  setChains,
  Chain,
  STORAGE_KEY,
  buildDefaults,
  loadStore,
  hasContent,
  mkEmpty,
} from "./components/data";
import { MapCell, CornucopiaCell } from "./components/MapCell";
import { EditModal } from "./components/EditModal";

type ToastState = { msg: string; kind: "ok" | "err" } | null;

// ─────────────────────────────────────────────────────────────────────────────
// CONTENT FIELDS — all fields that get swapped between cells
// ─────────────────────────────────────────────────────────────────────────────
type ContentFields = Pick<
  MapEntry,
  "name" | "type" | "description" | "notes" | "clues" |
  "theme" | "explorationState" | "isRestingLocation" | "coverType"
>;

function extractContent(m: MapEntry): ContentFields {
  return {
    name: m.name, type: m.type, description: m.description,
    notes: m.notes, clues: m.clues,
    theme: m.theme, explorationState: m.explorationState,
    isRestingLocation: m.isRestingLocation,
    coverType: m.coverType,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// BORDER COLOR BLENDING
// ─────────────────────────────────────────────────────────────────────────────

function blendColors(c1: string, c2: string): string {
  const toRgb = (c: string) => {
    const hex = c.replace('#', '');
    const full = hex.length === 3 ? hex.split('').map(ch => ch + ch).join('') : hex;
    return [0, 2, 4].map(i => parseInt(full.substr(i, 2), 16));
  };
  const [r1, g1, b1] = toRgb(c1);
  const [r2, g2, b2] = toRgb(c2);
  return `#${[Math.round((r1 + r2) / 2), Math.round((g1 + g2) / 2), Math.round((b1 + b2) / 2)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

const NORTH_BORDER = blendColors(REGION_PALETTE.iw.accent, REGION_PALETTE.vm.accent);
const SOUTH_BORDER = blendColors(REGION_PALETTE.gp.accent, REGION_PALETTE.dd.accent);
const WEST_BORDER  = blendColors(REGION_PALETTE.iw.accent, REGION_PALETTE.gp.accent);
const EAST_BORDER  = blendColors(REGION_PALETTE.vm.accent, REGION_PALETTE.dd.accent);

// ─────────────────────────────────────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [maps, setMaps] = useState<MapStore>(() => loadStore());
  const [editId, setEditId] = useState<string | null>(null);
  const [swapMode, setSwapMode] = useState(false);
  const [swapFirst, setSwapFirst] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<ToastState>(null);
  const [dragSrc, setDragSrc] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [activeChainFilter, setActiveChainFilter] = useState<string | null>(null);
  const [newThemeName, setNewThemeName] = useState("");
  const [newThemeColor, setNewThemeColor] = useState("#ffffff");
  const [showMapInfo, setShowMapInfo] = useState(false);
  const [chains, setChainsState] = useState<Chain[]>(() => {
    initializeChains();
    return getChains();
  });
  const importRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Chain / Theme helpers ─────────────────────────────────────────────
  const updateChains = (newChains: Chain[]) => {
    setChainsState(newChains);
    setChains(newChains);
  };

  // ── Persist ──────────────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
  }, [maps]);

  // ── Toast ────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ── Keyboard shortcuts ───────────────────────────────────────────────────
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editId) return;
        if (swapMode) { setSwapMode(false); setSwapFirst(null); return; }
        if (search) { setSearch(""); return; }
        if (activeChainFilter) { setActiveChainFilter(null); return; }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        document.getElementById("searchInput")?.focus();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [editId, swapMode, search, activeChainFilter]);

  // ── Swap (swaps ALL content fields, preserves id + region) ───────────────
  function doSwap(a: string, b: string) {
    setMaps((prev) => {
      const ca = extractContent(prev[a]);
      const cb = extractContent(prev[b]);
      return {
        ...prev,
        [a]: { ...prev[a], ...cb },
        [b]: { ...prev[b], ...ca },
      };
    });
    showToast(`Swapped ${a} ⇄ ${b}`);
  }

  function onCellClick(id: string) {
    if (swapMode) {
      if (!swapFirst) {
        setSwapFirst(id);
      } else {
        if (id === swapFirst) {
          showToast("Select a different map as the second target.", "err");
          return;
        }
        doSwap(swapFirst, id);
        setSwapMode(false);
        setSwapFirst(null);
      }
    } else {
      setEditId(id);
    }
  }

  // ── Search / filter ──────────────────────────────────────────────────────
  const q = search.toLowerCase().trim();

  function isMatch(id: string): boolean {
    const m = maps[id];
    if (!m) return false;
    if (activeChainFilter) {
      const chain = chains.find((c) => c.label === activeChainFilter);
      return !!chain?.ids.includes(id);
    }
    if (!q) return false;
    return (
      id.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.notes.toLowerCase().includes(q) ||
      m.clues.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q) ||
      m.region.toLowerCase().includes(q)
    );
  }

  const isFiltering = !!q || !!activeChainFilter;
  const matchIds = isFiltering
    ? GRID_CELLS.filter((c) => c.id && isMatch(c.id)).map((c) => c.id!)
    : [];

  // ── Export / Import ──────────────────────────────────────────────────────
  function exportJSON() {
    const blob = new Blob([JSON.stringify(maps, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "campaign-world.json";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Exported campaign-world.json");
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported: MapStore = JSON.parse(ev.target?.result as string);
        const defaults = buildDefaults();
        const merged: MapStore = { ...defaults };
        for (const [id, entry] of Object.entries(imported)) {
          if (merged[id]) merged[id] = { ...merged[id], ...entry };
          else merged[id] = entry;
        }
        setMaps(merged);
        showToast("Import successful.");
      } catch (_) {
        showToast("Import failed — invalid JSON.", "err");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const totalFilled = Object.values(maps).filter(hasContent).length;
  const totalMaps = Object.keys(maps).length;

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div style={{
      minHeight: "100vh",
      background: "#07080d",
      color: "#c9d1d9",
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      fontSize: 13,
      display: "flex",
      flexDirection: "column",
    }}>

      {/* ═══════════════════════════ HEADER ═════════════════════════════════ */}
      <header style={{
        background: "linear-gradient(180deg,#0e1117 0%,#0a0c12 100%)",
        borderBottom: "1px solid #1a1f2e",
        padding: "10px 20px",
        display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap",
        position: "sticky", top: 0, zIndex: 500,
        boxShadow: "0 2px 20px rgba(0,0,0,0.5)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <span style={{ fontSize: 20 }}>🗺</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#e2e8f0", letterSpacing: 0.5 }}>
              Campaign World Planner
            </div>
            <div style={{ fontSize: 10, color: "#3d4455", marginTop: 1 }}>
              {totalFilled} / {totalMaps} maps populated
            </div>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", flexGrow: 1, maxWidth: 280 }}>
          <span style={{ position: "absolute", left: 9, color: "#3d4455", fontSize: 13, pointerEvents: "none" }}>🔍</span>
          <input
            id="searchInput"
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setActiveChainFilter(null); }}
            placeholder="Search maps…  (Ctrl+F)"
            style={{
              width: "100%", background: "#0d1117", border: "1px solid #1e2535",
              color: "#c9d1d9", padding: "6px 28px 6px 28px",
              borderRadius: 7, fontSize: 12, outline: "none", fontFamily: "inherit",
            }}
          />
          {search && (
            <button onClick={() => setSearch("")}
              style={{ position: "absolute", right: 7, background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}>
              ✕
            </button>
          )}
        </div>
        {isFiltering && (
          <span style={{ fontSize: 11, color: "#4b5568", whiteSpace: "nowrap" }}>
            {matchIds.length} match{matchIds.length !== 1 ? "es" : ""}
          </span>
        )}

        {/* Toolbar */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginLeft: "auto" }}>
          <HdrBtn onClick={() => { setSwapMode(s => !s); setSwapFirst(null); }} active={swapMode}
            title="Manual swap mode — select two maps to swap their contents">
            ⇄ Swap Mode
          </HdrBtn>
          <HdrBtn onClick={exportJSON} variant="green">⬇ Export</HdrBtn>
          <HdrBtn onClick={() => importRef.current?.click()}>⬆ Import</HdrBtn>
          <input ref={importRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleImport} />
          <HdrBtn variant="red" onClick={() => {
            if (confirm("Reset ALL map data to defaults? This cannot be undone.")) {
              localStorage.removeItem(STORAGE_KEY);
              setMaps(buildDefaults());
              showToast("Data reset to defaults.");
            }
          }}>↺ Reset</HdrBtn>
        </div>
      </header>

      {/* ═══════════════════════ THEME FILTER BAR ═══════════════════════════ */}
      <div style={{
        background: "#0a0c10", borderBottom: "1px solid #13151e",
        padding: "7px 20px", display: "flex", alignItems: "center",
        gap: 10, flexWrap: "wrap", overflowX: "auto",
      }}>
        <span style={{ fontSize: 10, color: "#2e3447", textTransform: "uppercase", letterSpacing: 1, flexShrink: 0 }}>
          Themes
        </span>
        {/* Existing themes */}
        {chains.map((chain) => {
          const active = activeChainFilter === chain.label;
          return (
            <button key={chain.label}
              onClick={() => { setActiveChainFilter(active ? null : chain.label); setSearch(""); }}
              style={{
                background: active ? `${chain.color}22` : "transparent",
                border: `1px solid ${active ? chain.color : chain.color + "44"}`,
                color: active ? chain.color : chain.color + "88",
                borderRadius: 5, padding: "3px 10px", fontSize: 11,
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", gap: 5, transition: "all 0.15s",
              }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: chain.color, display: "inline-block", flexShrink: 0 }} />
              {chain.label} ({chain.ids.length})
            </button>
          );
        })}
        {/* Add new theme */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            value={newThemeName}
            onChange={(e) => setNewThemeName(e.target.value)}
            placeholder="New theme name"
            style={{
              background: "#0d1117", border: "1px solid #1e2535",
              color: "#c9d1d9", padding: "4px 8px",
              borderRadius: 4, fontSize: 11, outline: "none",
            }}
          />
          <input
            type="color"
            value={newThemeColor}
            onChange={(e) => setNewThemeColor(e.target.value)}
            style={{ width: 24, height: 24, padding: 0, border: "none", cursor: "pointer" }}
          />
          <button
            onClick={() => {
              const name = newThemeName.trim();
              if (!name) return;
              const exists = chains.some(c => c.label === name);
              if (exists) {
                showToast(`Theme "${name}" already exists.`, "err");
                return;
              }
              const newChain = { label: name, color: newThemeColor, ids: [] };
              updateChains([...chains, newChain]);
              setNewThemeName("");
              setNewThemeColor("#ffffff");
              showToast(`Theme "${name}" added.`);
            }}
            style={{
              background: "#14532d", border: "none", color: "#fff",
              padding: "3px 10px", borderRadius: 4, cursor: "pointer",
              fontSize: 11, fontFamily: "inherit",
            }}>
            Add
          </button>
        </div>
        {/* Map Info button */}
        <button
          onClick={() => setShowMapInfo(!showMapInfo)}
          style={{
            background: showMapInfo ? "#1e2535" : "transparent",
            border: "1px solid #1e2535",
            color: "#8b949e",
            padding: "3px 10px",
            borderRadius: 5,
            cursor: "pointer",
            fontSize: 11,
            fontFamily: "inherit",
            marginLeft: "auto",
          }}>
          ℹ Map Info
        </button>
        {/* Legend */}
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {([
            ["❄ Icy Wastelands", "iw"],
            ["🌋 Volcanic Mtns",  "vm"],
            ["🌿 Grassy Plains",  "gp"],
            ["🏜 Dry Desert",     "dd"],
            ["⬡ Borders",        "border"],
          ] as [string, string][]).map(([label, key]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: REGION_PALETTE[key].bg, border: `1px solid ${REGION_PALETTE[key].border}` }} />
              <span style={{ fontSize: 10, color: "#3d4455" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════ SWAP BAR ═══════════════════════════════════ */}
      {swapMode && (
        <div style={{
          background: "#1a1500", border: "1px solid #f0c04055",
          borderLeft: "3px solid #f0c040", padding: "8px 20px",
          display: "flex", alignItems: "center", gap: 12,
          fontSize: 12, color: "#f0c040",
        }}>
          <span style={{ fontSize: 16 }}>⇄</span>
          <span style={{ flex: 1 }}>
            {!swapFirst
              ? "SWAP MODE — Click the FIRST map to swap."
              : <><strong>First:</strong> {swapFirst}. Now click the SECOND map.</>
            }
          </span>
          <button onClick={() => { setSwapMode(false); setSwapFirst(null); }}
            style={{ background: "transparent", border: "1px solid #f0c04055", color: "#f0c040", padding: "3px 10px", borderRadius: 5, cursor: "pointer", fontSize: 11, fontFamily: "inherit" }}>
            Cancel (Esc)
          </button>
        </div>
      )}

      {/* ═══════════════════════ WORLD GRID ═════════════════════════════════ */}
      <div style={{ flex: 1, overflowX: "auto", overflowY: "auto", padding: "14px 20px 32px" }}>

        {/* Top labels: IW | North Border | VM */}
        <RegionLabelRow
          left="❄ Icy Wastelands" leftColor={REGION_PALETTE.iw.accent}
          center="North Border"   centerColor={NORTH_BORDER}
          right="🌋 Volcanic Mountains" rightColor={REGION_PALETTE.vm.accent}
          mb={4}
        />

        {/* Grid + W / E axis labels */}
        <div style={{ display: "flex", alignItems: "stretch", gap: 5 }}>
          <AxisLabel text="West Border" color={WEST_BORDER} />

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(11, 1fr)",
            gridTemplateRows: "repeat(11, 1fr)",
            gap: 3,
            width: "min(88vw, 726px)",
            flex: "0 0 auto",
          }}>
            {GRID_CELLS.map((cell, idx) => {
              // Corner: Cornucopia landmark
              if (!cell.id) return <CornucopiaCell key={idx} onClick={() => {}} />;

              const id = cell.id;
              const data = maps[id] ?? mkEmpty(id, cell.region);
              const matched = isFiltering ? matchIds.includes(id) : false;
              const dimmed = isFiltering && !matched;

              return (
                <MapCell
                  key={id}
                  id={id}
                  cssBase={cell.cssBase}
                  data={data}
                  isSwapFirst={swapMode && swapFirst === id}
                  isSwapSecond={false}
                  isDragOver={dragOver === id}
                  isDragSource={dragSrc === id}
                  isSearchMatch={matched}
                  isSearchDimmed={dimmed}
                  onClick={() => onCellClick(id)}
                  onDragStart={() => setDragSrc(id)}
                  onDragEnd={() => { setDragSrc(null); setDragOver(null); }}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(id); }}
                  onDragLeave={() => setDragOver(d => d === id ? null : d)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragSrc && dragSrc !== id) doSwap(dragSrc, id);
                    setDragSrc(null);
                    setDragOver(null);
                  }}
                />
              );
            })}
          </div>

          <AxisLabel text="East Border" color={EAST_BORDER} right />
        </div>

        {/* Bottom labels: GP | South Border | DD */}
        <RegionLabelRow
          left="🌿 Grassy Plains"  leftColor={REGION_PALETTE.gp.accent}
          center="South Border"    centerColor={SOUTH_BORDER}
          right="🏜 Dry Desert"    rightColor={REGION_PALETTE.dd.accent}
          mt={4}
        />
      </div>

      {/* ═══════════════════════ EDIT MODAL ═════════════════════════════════ */}
      {editId && maps[editId] && (
        <EditModal
          map={maps[editId]}
          onSave={(updated) => {
            setMaps(prev => ({ ...prev, [updated.id]: updated }));
            setEditId(null);
            showToast("Map saved.");
          }}
          onClose={() => setEditId(null)}
        />
      )}

      {/* ═══════════════════════ MAP INFO PANEL ════════════════════════════ */}
      {showMapInfo && (
        <div style={{
          position: "fixed", top: 60, right: 20,
          background: "#0e1117",
          border: "1px solid #1e2535",
          borderRadius: 10,
          padding: 16,
          zIndex: 600,
          minWidth: 260,
          maxWidth: 320,
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottom: "1px solid #1e2535", paddingBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0" }}>Map Information</span>
            <button onClick={() => setShowMapInfo(false)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, color: "#2e3447", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Themes & Colors</div>
            {chains.map((chain) => (
              <div key={chain.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <input
                  type="color"
                  value={chain.color}
                  onChange={(e) => {
                    const updated = chains.map(c => c.label === chain.label ? { ...c, color: e.target.value } : c);
                    updateChains(updated);
                  }}
                  style={{ width: 20, height: 20, padding: 0, border: "none", cursor: "pointer" }}
                />
                <span style={{ fontSize: 11, color: "#c9d1d9" }}>{chain.label}</span>
                <span style={{ fontSize: 10, color: "#3d4455", marginLeft: "auto" }}>({chain.ids.length} cells)</span>
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, color: "#2e3447", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Rest Markings</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <img src="/assets/Short Rest.png" alt="Short Rest" style={{ width: 20, height: 20, objectFit: "contain" }} />
              <span style={{ fontSize: 11, color: "#c9d1d9" }}>Short Rest</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <img src="/assets/Long Rest.png" alt="Long Rest" style={{ width: 20, height: 20, objectFit: "contain" }} />
              <span style={{ fontSize: 11, color: "#c9d1d9" }}>Long Rest</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11 }}>🏕</span>
              <span style={{ fontSize: 11, color: "#c9d1d9" }}>Resting Location</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 10, color: "#2e3447", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Other Markings</div>
            <div style={{ fontSize: 10, color: "#c9d1d9", marginBottom: 3 }}>● Not Viewed (fog of war)</div>
            <div style={{ fontSize: 10, color: "#c9d1d9", marginBottom: 3 }}>👁 Viewed / In Progress</div>
            <div style={{ fontSize: 10, color: "#c9d1d9", marginBottom: 3 }}>✗ Completed</div>
            <div style={{ fontSize: 10, color: "#c9d1d9" }}>Color stripe = Theme/Chain</div>
          </div>
        </div>
      )}

      {/* ═══════════════════════ TOAST ══════════════════════════════════════ */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24,
          background: toast.kind === "err" ? "#7f1d1d" : "#14532d",
          border: `1px solid ${toast.kind === "err" ? "#dc262688" : "#16a34a88"}`,
          color: "#fff", padding: "10px 18px", borderRadius: 8,
          fontSize: 13, zIndex: 1100,
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          animation: "slideIn .2s ease",
        }}>
          {toast.kind === "ok" ? "✓ " : "⚠ "}{toast.msg}
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes pulseRing {
          0%,100% { opacity:1; }
          50%      { opacity:0.3; }
        }
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:#07080d; }
        ::-webkit-scrollbar-thumb { background:#1e2535; border-radius:3px; }
        input, textarea, select, button { font-family:inherit; }
        textarea:focus, input:focus { border-color:#3b4a6b !important; }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// UI HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function HdrBtn({
  children, onClick, variant, active, title,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "green" | "red";
  active?: boolean;
  title?: string;
}) {
  const bg     = active ? "#c0800022" : variant === "green" ? "#14532d22" : variant === "red" ? "#7f1d1d22" : "transparent";
  const border = active ? "#f0c040"   : variant === "green" ? "#22a84a55" : variant === "red" ? "#dc262655" : "#1e2535";
  const color  = active ? "#f0c040"   : variant === "green" ? "#4ade80"   : variant === "red" ? "#f87171"   : "#8b949e";
  return (
    <button onClick={onClick} title={title} style={{
      background: bg, border: `1px solid ${border}`, color,
      padding: "5px 12px", borderRadius: 6, cursor: "pointer",
      fontSize: 12, whiteSpace: "nowrap", transition: "all 0.15s",
    }}>
      {children}
    </button>
  );
}

function RegionLabelRow({
  left, leftColor,
  center, centerColor,
  right, rightColor,
  mt, mb,
}: {
  left: string; leftColor: string;
  center: string; centerColor: string;
  right: string; rightColor: string;
  mt?: number; mb?: number;
}) {
  const lbl = (text: string, color: string, flex: number, align: "left" | "center" | "right" = "center") => (
    <div style={{ flex, textAlign: align, fontSize: 10, fontWeight: 700, color, letterSpacing: 1, textTransform: "uppercase", opacity: 0.65 }}>
      {text}
    </div>
  );
  return (
    <div style={{
      display: "flex",
      width: "min(88vw, 726px)",
      marginLeft: 26,
      marginTop: mt ?? 0,
      marginBottom: mb ?? 0,
      gap: 3,
    }}>
      {lbl(left, leftColor, 5)}
      {lbl(center, centerColor, 1)}
      {lbl(right, rightColor, 5)}
    </div>
  );
}

function AxisLabel({ text, color, right }: { text: string; color: string; right?: boolean }) {
  return (
    <div style={{
      writingMode: "vertical-rl",
      transform: right ? "none" : "rotate(180deg)",
      fontSize: 8,
      letterSpacing: 1,
      textTransform: "uppercase",
      color,
      opacity: 0.4,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: 14,
      userSelect: "none",
    }}>
      {text}
    </div>
  );
}
