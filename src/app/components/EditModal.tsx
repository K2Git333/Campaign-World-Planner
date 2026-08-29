import { useState, useEffect, useRef, Fragment } from "react";
import {
  MapEntry,
  REGION_PALETTE,
  THEMES,
  CHAINS,
  EXPLORATION_DEFS,
  ExplorationState,
  CoverType,
  chainFor,
} from "./data";

interface Props {
  map: MapEntry;
  onSave: (m: MapEntry) => void;
  onClose: () => void;
}

const COVER_OPTIONS: { value: CoverType; label: string }[] = [
  { value: "none",           label: "0 Cover"   },
  { value: "half",           label: "½ Cover"   },
  { value: "three_quarters", label: "¾ Cover"   },
];

export function EditModal({ map, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<MapEntry>({ ...map });
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { nameRef.current?.focus(); }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") onSave(draft);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [draft, onClose, onSave]);

  const set = (field: keyof MapEntry) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setDraft((d) => ({ ...d, [field]: e.target.value }));

  const setVal = <K extends keyof MapEntry>(field: K, val: MapEntry[K]) =>
    setDraft((d) => ({ ...d, [field]: val }));

  // Image file → data URI
  function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setVal("imageUrl", result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const pal = REGION_PALETTE[
    map.region === "Icy Wastelands" ? "iw"
    : map.region === "Volcanic Mountains" ? "vm"
    : map.region === "Grassy Plains" ? "gp"
    : map.region === "Dry Desert" ? "dd"
    : "border"
  ] ?? REGION_PALETTE["border"];

  const activeTheme = draft.theme ? THEMES[draft.theme] : undefined;
  const chain = chainFor(map.id);
  const chainIndex = chain ? chain.ids.indexOf(map.id) : -1;

  // Modal header derives its accent from active theme or region
  const headerAccent = activeTheme?.accentColor || pal.accent;
  const headerBg     = activeTheme?.headerBg     || pal.bg;
  const headerBorder = activeTheme?.borderColor   || pal.border;

  const expDef = EXPLORATION_DEFS[draft.explorationState ?? "not_viewed"];

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.85)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 900,
        backdropFilter: "blur(5px)",
        padding: 16,
      }}
    >
      <div
        style={{
          background: "#0e1117",
          border: `1px solid ${headerBorder}`,
          borderRadius: 12,
          width: 600,
          maxWidth: "100%",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: `0 0 0 1px ${headerBorder}44, 0 24px 70px rgba(0,0,0,0.8)`,
          overflow: "hidden",
        }}
      >
        {/* ── Modal header ──────────────────────────────────── */}
        <div style={{
          background: headerBg,
          borderBottom: `1px solid ${headerBorder}`,
          padding: "14px 20px",
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          flexShrink: 0,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 800, color: headerAccent, letterSpacing: 1 }}>
                {map.id}
              </span>
              <Pill text={map.region} color={pal.text} bg={`${pal.accent}18`} border={pal.border} />
              {activeTheme && (
                <Pill text={activeTheme.label} color={activeTheme.accentColor} bg={`${activeTheme.accentColor}18`} border={activeTheme.borderColor} />
              )}
              {chain && (
                <Pill
                  text={`${chain.label} Chain — step ${chainIndex + 1}/${chain.ids.length}`}
                  color={chain.color}
                  bg={`${chain.color}18`}
                  border={`${chain.color}55`}
                />
              )}
              <Pill
                text={expDef.label}
                color={expDef.borderColor === "#000000" ? "#555" : expDef.borderColor}
                bg={`${expDef.borderColor}18`}
                border={`${expDef.borderColor}55`}
              />
            </div>
            {/* Chain progress dots */}
            {chain && (
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {chain.ids.map((cid, i) => (
                  <div key={cid} title={cid} style={{
                    width: 22, height: 5, borderRadius: 3,
                    background: i === chainIndex ? chain.color : i < chainIndex ? `${chain.color}55` : "#1e2030",
                    border: `1px solid ${chain.color}44`,
                    transition: "background 0.2s",
                  }} />
                ))}
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: "2px 4px", borderRadius: 4, flexShrink: 0 }}
            title="Close (Esc)"
          >✕</button>
        </div>

        {/* ── Scrollable form ───────────────────────────────── */}
        <div style={{ overflowY: "auto", flex: 1, padding: "18px 20px" }}>

          {/* Row 1: Name + Type */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 16px", marginBottom: 14 }}>
            <Field label="Map Name">
              <input ref={nameRef} type="text" value={draft.name} onChange={set("name")}
                placeholder="Enter a name…" style={iStyle} />
            </Field>
            <Field label="Type / Terrain">
              <input type="text" value={draft.type} onChange={set("type")}
                placeholder="Forest, Dungeon, Village…" style={iStyle} />
            </Field>
          </div>

          {/* ── Section: Visual ─────────────────────────────── */}
          <SectionHeader label="Visual" />

          {/* Theme picker */}
          <Field label="Theme / Colour Palette" mb={12}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {Object.entries(THEMES).map(([key, def]) => {
                const active = draft.theme === key;
                const color = def.accentColor || "#555";
                return (
                  <button
                    key={key}
                    onClick={() => setVal("theme", key)}
                    style={{
                      background: active ? `${color}28` : "transparent",
                      border: `1px solid ${active ? color : color + "44"}`,
                      color: active ? color : color + "88",
                      borderRadius: 5,
                      padding: "3px 9px",
                      fontSize: 11,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      display: "flex", alignItems: "center", gap: 5,
                      transition: "all 0.12s",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {def.accentColor && (
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: def.accentColor, display: "inline-block", flexShrink: 0 }} />
                    )}
                    {def.label}
                  </button>
                );
              })}
            </div>
          </Field>

          {/* Image URL + upload */}
          <Field label="Background Image" mb={14}>
            <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <input
                type="text"
                value={draft.imageUrl}
                onChange={set("imageUrl")}
                placeholder="Paste image URL or upload a file…"
                style={{ ...iStyle, flex: 1 }}
              />
              <button
                onClick={() => fileRef.current?.click()}
                style={{
                  background: "#0d1117", border: "1px solid #1e2535", color: "#8b949e",
                  padding: "0 12px", borderRadius: 6, cursor: "pointer", fontSize: 11,
                  fontFamily: "inherit", whiteSpace: "nowrap", flexShrink: 0,
                }}
              >
                📁 Upload
              </button>
              {draft.imageUrl && (
                <button
                  onClick={() => setVal("imageUrl", "")}
                  style={{
                    background: "#0d1117", border: "1px solid #3d1515", color: "#f87171",
                    padding: "0 10px", borderRadius: 6, cursor: "pointer", fontSize: 11,
                    fontFamily: "inherit", flexShrink: 0,
                  }}
                >✕</button>
              )}
            </div>
            {draft.imageUrl && (
              <div style={{
                width: "100%", height: 70, borderRadius: 6, overflow: "hidden",
                border: "1px solid #1e2535", backgroundImage: `url(${draft.imageUrl})`,
                backgroundSize: "cover", backgroundPosition: "center",
              }} />
            )}
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageFile} />
            <div style={{ fontSize: 10, color: "#2e3447", marginTop: 4 }}>
              Uploaded images are stored as data URIs in localStorage — keep files under 500 KB.
            </div>
          </Field>

          {/* ── Section: Exploration ─────────────────────────── */}
          <SectionHeader label="Exploration Status" />

          <Field label="Exploration State" mb={14}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(Object.entries(EXPLORATION_DEFS) as [ExplorationState, typeof EXPLORATION_DEFS[ExplorationState]][]).map(([key, def]) => {
                const active = (draft.explorationState ?? "not_viewed") === key;
                const color = key === "not_viewed" ? "#555" : def.borderColor;
                return (
                  <button
                    key={key}
                    onClick={() => setVal("explorationState", key)}
                    style={{
                      background: active ? `${color}22` : "#080a0e",
                      border: `1px solid ${active ? color : "#1e2535"}`,
                      color: active ? color : "#4b5568",
                      borderRadius: 6,
                      padding: "6px 12px",
                      fontSize: 12,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      display: "flex", alignItems: "center", gap: 6,
                      transition: "all 0.12s",
                    }}
                  >
                    <span>{def.icon}</span>
                    {def.label}
                  </button>
                );
              })}
            </div>
            {draft.explorationState === "not_viewed" && (
              <div style={{ fontSize: 10, color: "#2e3447", marginTop: 6 }}>
                Fog of War — cell renders as solid black with all content hidden.
              </div>
            )}
            {draft.explorationState === "viewed" && (
              <div style={{ fontSize: 10, color: "#3b5080", marginTop: 6 }}>
                Viewed — shows background image and location name only. ID code and details are hidden.
              </div>
            )}
            {draft.explorationState === "in_progress" && (
              <div style={{ fontSize: 10, color: "#7a6200", marginTop: 6 }}>
                In Progress — full cell visible with yellow pulsing border.
              </div>
            )}
            {draft.explorationState === "completed" && (
              <div style={{ fontSize: 10, color: "#7a1a1a", marginTop: 6 }}>
                Completed — full cell visible with red border.
              </div>
            )}
          </Field>

          {/* ── Section: Resting Location ─────────────────────── */}
          <SectionHeader label="Resting Location" />

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={!!draft.isRestingLocation}
                onChange={(e) => setVal("isRestingLocation", e.target.checked)}
                style={{ width: 14, height: 14, accentColor: "#a3e635", cursor: "pointer" }}
              />
              <span style={{ fontSize: 12, color: draft.isRestingLocation ? "#a3e635" : "#4b5568" }}>
                🏕 Mark as Resting Location
              </span>
            </label>
          </div>

          {draft.isRestingLocation && (
            <Fragment>
              <Field label="Cover Level" mb={14}>
                <div style={{ display: "flex", gap: 6 }}>
                  {COVER_OPTIONS.map(({ value, label }) => {
                    const active = (draft.coverType ?? "none") === value;
                    return (
                      <button
                        key={value}
                        onClick={() => setVal("coverType", value)}
                        style={{
                          background: active ? "#1a2e0522" : "#080a0e",
                          border: `1px solid ${active ? "#a3e635" : "#1e2535"}`,
                          color: active ? "#a3e635" : "#4b5568",
                          borderRadius: 6,
                          padding: "6px 14px",
                          fontSize: 12,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          transition: "all 0.12s",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label="Rest Type" mb={14}>
                <div style={{ display: "flex", gap: 6 }}>
                  {[
                    { value: "none",  label: "No Rest"    },
                    { value: "short", label: "Short Rest" },
                    { value: "long",  label: "Long Rest"  },
                  ].map(({ value, label }) => {
                    const active = (draft.restType ?? "none") === value;
                    return (
                      <button
                        key={value}
                        onClick={() => setVal("restType", value)}
                        style={{
                          background: active ? "#1a2e0522" : "#080a0e",
                          border: `1px solid ${active ? "#a3e635" : "#1e2535"}`,
                          color: active ? "#a3e635" : "#4b5568",
                          borderRadius: 6,
                          padding: "6px 14px",
                          fontSize: 12,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          transition: "all 0.12s",
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </Field>
            </Fragment>
          )}

          {/* ── Section: Content ─────────────────────────────── */}
          <SectionHeader label="Content" />

          <Field label="Description" mb={12}>
            <textarea value={draft.description} onChange={set("description")}
              placeholder="Describe this location in detail…" rows={4}
              style={{ ...iStyle, resize: "vertical", minHeight: 80 }} />
          </Field>

          <Field label="DM Notes  (private)" mb={12}>
            <textarea value={draft.notes} onChange={set("notes")}
              placeholder="Private DM notes — stat blocks, DCs, triggers…" rows={4}
              style={{ ...iStyle, resize: "vertical", minHeight: 80 }} />
          </Field>

          <Field label="Clues / Chain Links" mb={0}>
            <textarea value={draft.clues} onChange={set("clues")}
              placeholder="Clue chain info, leads to…" rows={3}
              style={{ ...iStyle, resize: "vertical", minHeight: 64 }} />
          </Field>
        </div>

        {/* ── Footer ───────────────────────────────────────── */}
        <div style={{
          borderTop: "1px solid #1a1f2e",
          padding: "12px 20px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0,
          background: "#0a0c10",
        }}>
          <span style={{ fontSize: 10, color: "#2e3447" }}>Ctrl+↵ to save · Esc to close</span>
          <div style={{ display: "flex", gap: 8 }}>
            <ModalBtn onClick={onClose} variant="ghost">Cancel</ModalBtn>
            <ModalBtn onClick={() => onSave(draft)} variant="primary">💾 Save</ModalBtn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <div style={{
      fontSize: 9,
      fontWeight: 800,
      color: "#2e3447",
      textTransform: "uppercase",
      letterSpacing: 1.5,
      marginBottom: 8,
      borderBottom: "1px solid #12151e",
      paddingBottom: 5,
      marginTop: 4,
    }}>
      {label}
    </div>
  );
}

function Field({ label, children, mb = 0 }: { label: string; children: React.ReactNode; mb?: number }) {
  return (
    <div style={{ marginBottom: mb }}>
      <label style={{
        display: "block", fontSize: 10, fontWeight: 700, color: "#3d4a5e",
        marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.8,
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Pill({ text, color, bg, border }: { text: string; color: string; bg: string; border: string }) {
  return (
    <span style={{
      background: bg, border: `1px solid ${border}`, borderRadius: 4,
      padding: "1px 7px", fontSize: 10, color, letterSpacing: 0.5,
      textTransform: "uppercase", whiteSpace: "nowrap",
    }}>
      {text}
    </span>
  );
}

const iStyle: React.CSSProperties = {
  width: "100%",
  background: "#080a0e",
  border: "1px solid #1e2535",
  color: "#c9d1d9",
  padding: "8px 10px",
  borderRadius: 6,
  fontSize: 13,
  fontFamily: "inherit",
  outline: "none",
  transition: "border-color 0.15s",
};

function ModalBtn({
  children, onClick, variant,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant: "primary" | "ghost";
}) {
  return (
    <button
      onClick={onClick}
      style={{
        background: variant === "primary" ? "#1a6b2e" : "transparent",
        color: variant === "primary" ? "#fff" : "#5a6278",
        border: `1px solid ${variant === "primary" ? "#22a84a" : "#2a2f3e"}`,
        padding: "7px 16px", borderRadius: 6, cursor: "pointer",
        fontSize: 13, fontFamily: "inherit",
        fontWeight: variant === "primary" ? 600 : 400,
        transition: "background 0.12s, color 0.12s",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        if (variant === "primary") el.style.background = "#22a84a";
        else el.style.color = "#c9d1d9";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        if (variant === "primary") el.style.background = "#1a6b2e";
        else el.style.color = "#5a6278";
      }}
    >
      {children}
    </button>
  );
}
