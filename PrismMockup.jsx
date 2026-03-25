import { useState, useEffect } from "react";

const dark = {
  bgBase: "#09090B", bgSurface: "#111113", bgElevated: "#18181B",
  bgHover: "#1F1F23", bgActive: "#27272A", bgInput: "#0F0F12",
  borderSubtle: "rgba(255,255,255,0.06)", borderDefault: "rgba(255,255,255,0.10)",
  borderStrong: "rgba(255,255,255,0.16)",
  textPrimary: "#FAFAFA", textSecondary: "#A1A1AA", textTertiary: "#63636E", textGhost: "#3F3F46",
  accent: "#6366F1", accentHover: "#818CF8", accentMuted: "rgba(99,102,241,0.12)",
  success: "#22C55E", warning: "#FBBF24", error: "#EF4444", info: "#38BDF8", ai: "#A78BFA",
  kw: "#A5B4FC", str: "#34D399", fn: "#7DD3FC", num: "#FCD34D", tp: "#C4B5FD", cm: "#4B5563",
};
const light = {
  bgBase: "#FFFFFF", bgSurface: "#F8F8FA", bgElevated: "#F0F0F3",
  bgHover: "#EBEBEF", bgActive: "#E4E4E8", bgInput: "#FFFFFF",
  borderSubtle: "rgba(0,0,0,0.06)", borderDefault: "rgba(0,0,0,0.10)",
  borderStrong: "rgba(0,0,0,0.18)",
  textPrimary: "#111113", textSecondary: "#63636E", textTertiary: "#9D9DA6", textGhost: "#C8C8CE",
  accent: "#4F46E5", accentHover: "#6366F1", accentMuted: "rgba(79,70,229,0.08)",
  success: "#16A34A", warning: "#D97706", error: "#DC2626", info: "#2563EB", ai: "#7C3AED",
  kw: "#4338CA", str: "#059669", fn: "#2563EB", num: "#B45309", tp: "#7C3AED", cm: "#9CA3AF",
};

const SidebarIcon = ({ path, active, t }) => (
  <div style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, color: active ? t.textPrimary : t.textTertiary, background: active ? "rgba(255,255,255,0.06)" : "transparent", position: "relative", cursor: "pointer" }}>
    {active && <div style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: 2, background: t.accent, borderRadius: "0 2px 2px 0" }} />}
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
  </div>
);

const Sidebar = ({ t, activeIcon = 0 }) => {
  const icons = [
    "M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9zM13 2v7h7",
    "M21 21l-4.35-4.35M11 3a8 8 0 100 16 8 8 0 000-16z",
    "M4 17l6-6-6-6M12 19h8",
    "M18 21a3 3 0 100-6 3 3 0 000 6zM6 9a3 3 0 100-6 3 3 0 000 6zM6 21V9a9 9 0 009 9",
  ];
  return (
    <div style={{ width: 48, background: t.bgSurface, borderRight: `1px solid ${t.borderSubtle}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 0", gap: 2, flexShrink: 0 }}>
      {icons.map((p, i) => <SidebarIcon key={i} path={p} active={i === activeIcon} t={t} />)}
      <div style={{ flex: 1 }} />
      <SidebarIcon path="M13 2L3 14h9l-1 8 10-12h-9l1-8z" active={false} t={t} />
    </div>
  );
};

const TitleBar = ({ t, ws = "aether-labs / aether-app" }) => (
  <div style={{ height: 38, background: t.bgSurface, display: "flex", alignItems: "center", padding: "0 12px", gap: 8, borderBottom: `1px solid ${t.borderSubtle}`, flexShrink: 0 }}>
    <div style={{ display: "flex", gap: 6, marginRight: 8 }}>
      {["#EF4444", "#FBBF24", "#22C55E"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
    </div>
    <span style={{ color: t.textTertiary, fontSize: 13, padding: "2px 6px" }}>&#9666;</span>
    <span style={{ color: t.textTertiary, fontSize: 13, padding: "2px 6px" }}>&#9656;</span>
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 6, border: `1px solid ${t.borderDefault}`, color: t.textPrimary, fontSize: 13, fontWeight: 500 }}>
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: t.accent }} />
      {ws}
      <span style={{ color: t.textGhost, fontSize: 10 }}>&#9662;</span>
    </div>
    <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
      {["⌘K", "◑", "⚙"].map(l => <span key={l} style={{ color: t.textTertiary, fontSize: 12, fontFamily: "monospace", padding: "4px 8px", borderRadius: 4 }}>{l}</span>)}
    </div>
  </div>
);

const StatusBar = ({ t, items }) => (
  <div style={{ height: 24, background: t.bgSurface, borderTop: `1px solid ${t.borderSubtle}`, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 11, color: t.textTertiary, gap: 12, flexShrink: 0 }}>
    {items.map((item, i) => <span key={i} style={{ color: item.color || t.textTertiary, display: "flex", alignItems: "center", gap: 4, ...(item.right ? { marginLeft: "auto" } : {}) }}>{item.label}</span>)}
  </div>
);

const TabBar = ({ t, tabs, activeIdx = 0 }) => (
  <div style={{ height: 34, background: t.bgSurface, display: "flex", alignItems: "stretch", borderBottom: `1px solid ${t.borderSubtle}`, padding: "0 4px", flexShrink: 0 }}>
    {tabs.map((tab, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 14px", fontSize: 13, color: i === activeIdx ? t.textPrimary : t.textTertiary, borderBottom: `2px solid ${i === activeIdx ? t.accent : "transparent"}`, cursor: "pointer" }}>
        {tab.icon && <span style={{ fontSize: 11, color: tab.iconColor || t.textTertiary }}>{tab.icon}</span>}
        {tab.label}
      </div>
    ))}
    <div style={{ color: t.textGhost, padding: "0 10px", fontSize: 16, display: "flex", alignItems: "center" }}>+</div>
  </div>
);

const TermLine = ({ t, children }) => <div style={{ margin: "2px 0", lineHeight: "20px" }}>{children}</div>;
const Prompt = ({ t, path = "~/aether-app" }) => <span style={{ color: t.accent }}>{path} $</span>;
const Ai = ({ t, children }) => <span style={{ color: t.ai }}>{children}</span>;
const White = ({ t, children }) => <span style={{ color: t.textPrimary }}>{children}</span>;
const Path = ({ t, children }) => <span style={{ color: t.info, textDecoration: "underline", textDecorationColor: `${t.info}44` }}>{children}</span>;
const Dim = ({ t, children }) => <span style={{ color: t.textGhost }}>{children}</span>;

// Scene 1: Terminal-only boot state
const SceneBoot = ({ t }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <TabBar t={t} tabs={[{ label: "Terminal: claude" }]} />
    <div style={{ flex: 1, padding: "12px 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: t.textSecondary, overflow: "hidden" }}>
      <TermLine t={t}><Prompt t={t} /> <White t={t}>claude</White></TermLine>
      <div style={{ margin: "8px 0", color: t.textPrimary }}>
        <div>╭────────────────────────────────────╮</div>
        <div>│  <Ai t={t}>Claude Code</Ai> v1.0.8              │</div>
        <div>╰────────────────────────────────────╯</div>
      </div>
      <TermLine t={t}><Ai t={t}>⟩</Ai> <White t={t}>Welcome! I can see this is an Electron + React</White></TermLine>
      <TermLine t={t}><White t={t}>  project using Vite. What would you like to build?</White></TermLine>
      <div style={{ height: 16 }} />
      <TermLine t={t}><Ai t={t}>⟩</Ai> <Dim t={t}>█</Dim></TermLine>
    </div>
    <div style={{ background: t.bgSurface, borderTop: `1px solid ${t.borderSubtle}`, padding: "6px 12px", display: "flex", gap: 6, flexWrap: "wrap" }}>
      {["npm run dev", "npm test", "git status", "claude -c"].map(c => (
        <span key={c} style={{ padding: "4px 10px", borderRadius: 4, border: `1px solid ${t.borderSubtle}`, color: t.textSecondary, fontSize: 11 }}>{c}</span>
      ))}
    </div>
  </div>
);

// Scene 2: Autocomplete
const SceneAutocomplete = ({ t }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <TabBar t={t} tabs={[{ label: "Terminal: claude" }]} />
    <div style={{ flex: 1, padding: "12px 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: t.textSecondary, overflow: "hidden" }}>
      <TermLine t={t}><Prompt t={t} /> <White t={t}>claude --</White><Dim t={t}>█</Dim></TermLine>
      <div style={{ background: t.bgElevated, border: `1px solid ${t.borderDefault}`, borderRadius: 8, padding: "8px 0", margin: "8px 0 8px 28px", maxWidth: 420, fontSize: 12, fontFamily: "Inter, sans-serif" }}>
        {[
          { group: "Session" },
          { flag: "-c, --continue", desc: "Resume most recent session", sel: false },
          { flag: "-r, --resume <id>", desc: "Resume session by name", sel: false },
          { group: "Model" },
          { flag: "--model <model>", desc: "Set model (opus, sonnet)", sel: false },
          { flag: "--effort <level>", desc: "low / medium / high / max", sel: false },
          { group: "Permissions" },
          { flag: "--dangerously-skip-permissions", desc: "Skip all prompts", sel: true },
        ].map((item, i) => item.group ? (
          <div key={i} style={{ padding: "6px 12px 2px", fontSize: 10, fontWeight: 500, color: t.textGhost, letterSpacing: "0.04em", textTransform: "uppercase" }}>{item.group}</div>
        ) : (
          <div key={i} style={{ padding: "4px 12px", display: "flex", gap: 12, alignItems: "baseline", color: item.sel ? t.textPrimary : t.textSecondary, background: item.sel ? t.accentMuted : "transparent" }}>
            <span style={{ color: t.accentHover, fontFamily: "monospace", fontSize: 12, minWidth: 200 }}>{item.flag}</span>
            <span style={{ color: item.sel ? t.textSecondary : t.textTertiary, fontSize: 12 }}>{item.desc}</span>
          </div>
        ))}
        {/* Warning for dangerous flag */}
        <div style={{ padding: "6px 12px 4px", fontSize: 11, color: t.warning, borderTop: `1px solid ${t.borderSubtle}`, marginTop: 4 }}>
          ⚠ Use only in trusted environments. Claude will execute without confirmation.
        </div>
      </div>
    </div>
  </div>
);

// Scene 3: Command Resolution
const SceneResolve = ({ t }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <TabBar t={t} tabs={[{ label: "Terminal" }]} />
    <div style={{ flex: 1, padding: "12px 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: t.textSecondary, overflow: "hidden" }}>
      <TermLine t={t}><Prompt t={t} /> <White t={t}>start dev server</White></TermLine>
      <div style={{ background: t.bgSurface, border: `1px solid ${t.accent}33`, borderRadius: 8, padding: "10px 14px", margin: "8px 0 8px 28px", maxWidth: 380, fontFamily: "Inter, sans-serif" }}>
        <div style={{ color: t.textSecondary, fontSize: 12 }}>→ <span style={{ color: t.accentHover, fontFamily: "monospace", fontSize: 13 }}>npm run dev</span></div>
        <div style={{ color: t.textGhost, fontSize: 11, marginTop: 4 }}>Resolved from package.json → "dev": "vite"</div>
        <div style={{ color: t.textGhost, fontSize: 11, marginTop: 6 }}>Enter to run · Esc to cancel · Tab to edit</div>
      </div>
      <div style={{ height: 12 }} />
      <TermLine t={t}><Prompt t={t} /> <White t={t}>run tests</White></TermLine>
      <div style={{ background: t.bgSurface, border: `1px solid ${t.accent}33`, borderRadius: 8, padding: "10px 14px", margin: "8px 0 8px 28px", maxWidth: 380, fontFamily: "Inter, sans-serif" }}>
        <div style={{ color: t.textSecondary, fontSize: 12 }}>→ <span style={{ color: t.accentHover, fontFamily: "monospace", fontSize: 13 }}>npm run test</span></div>
        <div style={{ color: t.textGhost, fontSize: 11, marginTop: 4 }}>Resolved from package.json → "test": "vitest"</div>
        <div style={{ color: t.textGhost, fontSize: 11, marginTop: 6 }}>Enter to run · Esc to cancel</div>
      </div>
      <div style={{ height: 12 }} />
      <TermLine t={t}><Prompt t={t} /> <White t={t}>deploy</White></TermLine>
      <div style={{ background: t.bgSurface, border: `1px solid ${t.warning}33`, borderRadius: 8, padding: "10px 14px", margin: "8px 0 8px 28px", maxWidth: 380, fontFamily: "Inter, sans-serif" }}>
        <div style={{ color: t.warning, fontSize: 12 }}>⚠ No deploy script found</div>
        <div style={{ color: t.textTertiary, fontSize: 11, marginTop: 4 }}>Suggestions:</div>
        <div style={{ color: t.accentHover, fontFamily: "monospace", fontSize: 12, marginTop: 2 }}>→ vercel deploy</div>
        <div style={{ color: t.accentHover, fontFamily: "monospace", fontSize: 12, marginTop: 2 }}>→ netlify deploy --prod</div>
      </div>
    </div>
  </div>
);

// Scene 4: Editor + Browser split
const SceneSplit = ({ t }) => {
  const lines = [
    [{ c: t.kw, t: "import" }, { c: t.textPrimary, t: " { " }, { c: t.textPrimary, t: "useState" }, { c: t.textPrimary, t: " } " }, { c: t.kw, t: "from" }, { c: t.str, t: " 'react'" }],
    [{ c: t.kw, t: "import" }, { c: t.textPrimary, t: " { " }, { c: t.textPrimary, t: "Button" }, { c: t.textPrimary, t: " } " }, { c: t.kw, t: "from" }, { c: t.str, t: " './ui/Button'" }],
    [],
    [{ c: t.kw, t: "export default function" }, { c: t.fn, t: " App" }, { c: t.textTertiary, t: "() {" }],
    [{ c: t.textPrimary, t: "  " }, { c: t.kw, t: "const" }, { c: t.textPrimary, t: " [count, setCount] = " }, { c: t.fn, t: "useState" }, { c: t.textTertiary, t: "(" }, { c: t.num, t: "0" }, { c: t.textTertiary, t: ")" }],
    [],
    [{ c: t.textPrimary, t: "  " }, { c: t.kw, t: "return" }, { c: t.textTertiary, t: " (" }],
    [{ c: t.textPrimary, t: "    <" }, { c: t.fn, t: "div" }, { c: t.textPrimary, t: " className=" }, { c: t.str, t: '"container"' }, { c: t.textTertiary, t: ">" }],
    [{ c: t.textPrimary, t: "      <" }, { c: t.fn, t: "h1" }, { c: t.textTertiary, t: ">" }, { c: t.textPrimary, t: "Aether App" }, { c: t.textTertiary, t: "</" }, { c: t.fn, t: "h1" }, { c: t.textTertiary, t: ">" }],
    [{ c: t.textPrimary, t: "      <" }, { c: t.tp, t: "Button" }, { c: t.textPrimary, t: " onClick=" }, { c: t.textTertiary, t: "{() => " }, { c: t.fn, t: "setCount" }, { c: t.textTertiary, t: "(c => c + " }, { c: t.num, t: "1" }, { c: t.textTertiary, t: ")}>" }],
    [{ c: t.textPrimary, t: "        Count: " }, { c: t.textTertiary, t: "{count}" }],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <TabBar t={t} tabs={[
        { label: "App.tsx", icon: "TS", iconColor: t.info },
        { label: "preview", icon: "●", iconColor: t.success },
      ]} />
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Editor */}
        <div style={{ flex: 1, display: "flex", minWidth: 0 }}>
          <div style={{ width: 44, padding: "8px 0", textAlign: "right" }}>
            {lines.map((_, i) => <div key={i} style={{ padding: "0 10px 0 0", fontFamily: "monospace", fontSize: 12, color: t.textGhost, lineHeight: "20px" }}>{i + 1}</div>)}
          </div>
          <div style={{ flex: 1, padding: "8px 0 8px 8px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, overflow: "hidden" }}>
            {lines.map((tokens, i) => (
              <div key={i} style={{ lineHeight: "20px", whiteSpace: "nowrap", minHeight: 20 }}>
                {tokens.map((tok, j) => <span key={j} style={{ color: tok.c }}>{tok.t}</span>)}
              </div>
            ))}
          </div>
        </div>
        {/* Browser */}
        <div style={{ width: "42%", borderLeft: `1px solid ${t.borderSubtle}`, display: "flex", flexDirection: "column" }}>
          <div style={{ height: 32, background: t.bgSurface, display: "flex", alignItems: "center", padding: "0 8px", gap: 6, borderBottom: `1px solid ${t.borderSubtle}` }}>
            {["◂", "▸", "↻"].map(n => <span key={n} style={{ color: t.textGhost, fontSize: 11, padding: "2px 4px" }}>{n}</span>)}
            <div style={{ flex: 1, background: t.bgInput, border: `1px solid ${t.borderSubtle}`, borderRadius: 4, padding: "3px 8px", fontFamily: "monospace", fontSize: 11, color: t.textSecondary }}>localhost:5173</div>
          </div>
          <div style={{ flex: 1, background: "#FFFFFF", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: "#111113" }}>Aether App</div>
            <div style={{ padding: "8px 24px", background: "#4F46E5", color: "#FFF", borderRadius: 8, fontSize: 14, fontWeight: 500 }}>Count: 0</div>
            <div style={{ fontSize: 12, color: "#9D9DA6" }}>Live preview from Claude's output</div>
          </div>
        </div>
      </div>
      {/* Terminal at bottom */}
      <div style={{ borderTop: `1px solid ${t.borderSubtle}`, background: t.bgBase }}>
        <div style={{ height: 28, display: "flex", alignItems: "stretch", borderBottom: `1px solid ${t.borderSubtle}`, padding: "0 12px" }}>
          {["Terminal", "Problems", "Output"].map((tab, i) => (
            <div key={tab} style={{ fontSize: 11, letterSpacing: "0.02em", textTransform: "uppercase", color: i === 0 ? t.textPrimary : t.textTertiary, padding: "0 10px", display: "flex", alignItems: "center", borderBottom: `1px solid ${i === 0 ? t.accent : "transparent"}` }}>{tab}</div>
          ))}
        </div>
        <div style={{ padding: "8px 12px", fontFamily: "monospace", fontSize: 13, color: t.textSecondary, lineHeight: "18px" }}>
          <div><Ai t={t}>⟩</Ai> Created <Path t={t}>src/App.tsx</Path> and <Path t={t}>src/ui/Button.tsx</Path></div>
          <div style={{ marginTop: 2 }}><Ai t={t}>⟩</Ai> <White t={t}>Dev server running at localhost:5173</White></div>
        </div>
      </div>
    </div>
  );
};

// Scene 5: Sub-agents
const SceneAgents = ({ t }) => (
  <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
    <TabBar t={t} tabs={[
      { label: "Terminal: claude" },
      { label: "Agent: reviewer", iconColor: t.info },
    ]} />
    <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
      {/* Main agent */}
      <div style={{ flex: 1, padding: "12px 16px", fontFamily: "monospace", fontSize: 13, color: t.textSecondary, overflow: "hidden" }}>
        <TermLine t={t}><Ai t={t}>⟩</Ai> <White t={t}>Building the auth module. I've spawned</White></TermLine>
        <TermLine t={t}><White t={t}>  a code reviewer to check security while</White></TermLine>
        <TermLine t={t}><White t={t}>  I continue building.</White></TermLine>
        <div style={{ height: 12 }} />
        <TermLine t={t}><Ai t={t}>⟩</Ai> Created <Path t={t}>src/auth/oauth.ts</Path></TermLine>
        <TermLine t={t}><Ai t={t}>⟩</Ai> Created <Path t={t}>src/auth/session.ts</Path></TermLine>
        <div style={{ height: 12 }} />
        <TermLine t={t}><Ai t={t}>⟩</Ai> <White t={t}>Adding PKCE flow now...</White><Dim t={t}>█</Dim></TermLine>
      </div>
      {/* Sub-agent */}
      <div style={{ flex: 1, borderLeft: `2px solid ${t.info}`, background: t.bgBase === "#09090B" ? "#0D0D10" : "#F5F5F8", padding: "12px 16px", fontFamily: "monospace", fontSize: 13, color: t.textSecondary, overflow: "hidden" }}>
        <div style={{ fontSize: 11, fontFamily: "Inter, sans-serif", fontWeight: 500, letterSpacing: "0.02em", color: t.info, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.info }} />
          code-reviewer · sonnet · Read, Grep, Glob
        </div>
        <TermLine t={t}><span style={{ color: t.info }}>⟩</span> <White t={t}>Scanning src/auth/...</White></TermLine>
        <div style={{ height: 8 }} />
        <TermLine t={t}><span style={{ color: t.error }}>●</span> <White t={t}>SQL injection risk</White></TermLine>
        <TermLine t={t}><Dim t={t}>  src/auth/query.ts:42</Dim></TermLine>
        <TermLine t={t}><Dim t={t}>  Direct string interpolation</Dim></TermLine>
        <div style={{ height: 6 }} />
        <TermLine t={t}><span style={{ color: t.warning }}>●</span> <White t={t}>Missing CSRF validation</White></TermLine>
        <TermLine t={t}><Dim t={t}>  src/auth/middleware.ts:18</Dim></TermLine>
        <div style={{ height: 6 }} />
        <TermLine t={t}><span style={{ color: t.success }}>●</span> <White t={t}>Token rotation looks good</White></TermLine>
        <div style={{ height: 8 }} />
        <TermLine t={t}><span style={{ color: t.info }}>⟩</span> <Dim t={t}>Scanned 4/12 files...</Dim></TermLine>
      </div>
    </div>
  </div>
);

const scenes = [
  { id: "boot", label: "Terminal boot", component: SceneBoot },
  { id: "autocomplete", label: "Autocomplete", component: SceneAutocomplete },
  { id: "resolve", label: "Command resolve", component: SceneResolve },
  { id: "split", label: "Editor + browser", component: SceneSplit },
  { id: "agents", label: "Sub-agents", component: SceneAgents },
];

export default function PrismMockup() {
  const [isDark, setIsDark] = useState(true);
  const [activeScene, setActiveScene] = useState(0);
  const t = isDark ? dark : light;
  const Scene = scenes[activeScene].component;

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", color: t.textPrimary, padding: "0 0 1rem" }}>
      {/* Controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", background: t.bgElevated, borderRadius: 8, border: `1px solid ${t.borderDefault}`, overflow: "hidden" }}>
          {scenes.map((s, i) => (
            <button key={s.id} onClick={() => setActiveScene(i)} style={{ padding: "6px 12px", fontSize: 12, fontWeight: i === activeScene ? 500 : 400, color: i === activeScene ? t.textPrimary : t.textTertiary, background: i === activeScene ? t.accentMuted : "transparent", border: "none", cursor: "pointer", borderRight: i < scenes.length - 1 ? `1px solid ${t.borderSubtle}` : "none", whiteSpace: "nowrap" }}>{s.label}</button>
          ))}
        </div>
        <button onClick={() => setIsDark(!isDark)} style={{ padding: "6px 14px", fontSize: 12, fontWeight: 500, color: t.textSecondary, background: t.bgElevated, border: `1px solid ${t.borderDefault}`, borderRadius: 6, cursor: "pointer", marginLeft: "auto" }}>
          {isDark ? "☀ Light mode" : "◑ Dark mode"}
        </button>
      </div>

      {/* IDE Frame */}
      <div style={{ background: t.bgBase, borderRadius: 10, overflow: "hidden", border: `1px solid ${t.borderDefault}` }}>
        <TitleBar t={t} />
        <div style={{ display: "flex", height: activeScene === 3 ? 440 : 380 }}>
          <Sidebar t={t} activeIcon={activeScene === 3 ? 0 : 2} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <Scene t={t} />
          </div>
        </div>
        <StatusBar t={t} items={[
          { label: `⚡ Claude: ${activeScene === 4 ? "active" : "ready"}`, color: t.ai },
          { label: "⎇ main", color: t.textPrimary },
          ...(activeScene === 4 ? [{ label: "🔵 Reviewer: scanning", color: t.info }] : []),
          { label: "TypeScript + React", right: true },
          { label: activeScene === 4 ? "Tokens: 28.4k  $0.24" : "Node 20.11" },
        ]} />
      </div>
    </div>
  );
}
