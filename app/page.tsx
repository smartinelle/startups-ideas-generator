"use client";

import { useState, useEffect } from "react";

interface IdeaCard {
  name: string;
  thesis: string;
  pitch: string;
  why_now: string;
  synthesis?: { technical: string; economic: string; strategic: string; symbolic: string };
  scores: { technical: number; economic: number; strategic: number; symbolic: number };
}

interface SavedIdea extends IdeaCard {
  id: string;
  savedAt: number;
  signals: Record<DimKey, string[]>;
}

const DIMENSIONS = {
  technical: {
    label: "Technical Feasibility",
    bg: "bg-blue-500/10",
    pill: "bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/40",
    pillActive: "bg-blue-500 text-white ring-1 ring-blue-400",
    header: "text-blue-400",
    bar: "bg-blue-500",
    options: [
      "Robotics / embodied AI",
      "Large language models",
      "Computer vision",
      "Autonomous vehicles",
      "Biotech / CRISPR",
      "Energy storage",
      "Photonics / sensors",
      "Simulation / digital twins",
      "Autonomous labs",
      "Edge computing",
      "Quantum computing",
      "Brain-computer interfaces",
      "Synthetic biology",
      "Spatial computing / AR/VR",
      "Humanoid robotics",
    ],
  },
  economic: {
    label: "Economic Value",
    bg: "bg-green-500/10",
    pill: "bg-green-500/20 text-green-300 ring-1 ring-green-500/40",
    pillActive: "bg-green-500 text-white ring-1 ring-green-400",
    header: "text-green-400",
    bar: "bg-green-500",
    options: [
      "Labor shortage / automation",
      "High-cost healthcare workflows",
      "Supply chain inefficiency",
      "Infrastructure maintenance",
      "Risk / compliance burden",
      "Resource efficiency",
      "Logistics optimization",
      "Financial services friction",
      "Education access gap",
      "Physical throughput limits",
      "Housing shortage",
      "Mental health crisis",
      "Cybersecurity burden",
      "Water scarcity",
      "Skilled trades gap",
    ],
  },
  strategic: {
    label: "Strategic Timing",
    bg: "bg-orange-500/10",
    pill: "bg-orange-500/20 text-orange-300 ring-1 ring-orange-500/40",
    pillActive: "bg-orange-500 text-white ring-1 ring-orange-400",
    header: "text-orange-400",
    bar: "bg-orange-500",
    options: [
      "AI transition wave",
      "Demographic aging",
      "Geopolitical fragmentation",
      "Defense / national security",
      "Climate adaptation",
      "Reindustrialization",
      "Energy transition",
      "Robotics deployment wave",
      "AI regulation wave",
      "Nuclear renaissance",
      "Biosecurity threat",
      "Urbanization pressure",
      "Cost threshold crossed",
      "Incumbent market exit",
      "Infrastructure buildout wave",
    ],
  },
  symbolic: {
    label: "Symbolic Imagination",
    bg: "bg-purple-500/10",
    pill: "bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/40",
    pillActive: "bg-purple-500 text-white ring-1 ring-purple-400",
    header: "text-purple-400",
    bar: "bg-purple-500",
    options: [
      "Autonomous civilization",
      "Human enhancement / longevity",
      "Planetary nervous system",
      "Ecological restoration",
      "Machine labor liberation",
      "Abundance for all",
      "Post-scarcity future",
      "Digital democracy",
      "Radical transparency",
      "Universal basic services",
      "The legible world",
      "Work redefined",
      "Biological sovereignty",
      "The great reconnection",
      "Longevity / radical life expansion",
    ],
  },
} as const;

type DimKey = keyof typeof DIMENSIONS;

const STORAGE_KEY = "startup-ideas-history";

function loadHistory(): SavedIdea[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistHistory(ideas: SavedIdea[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
}

function ScoreBar({ score, bar }: { score: number; bar: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${score * 10}%` }} />
      </div>
      <span className="text-xs font-mono text-white/50 w-4">{score}</span>
    </div>
  );
}

function IdeaDetail({ idea }: { idea: IdeaCard }) {
  return (
    <div className="space-y-5">
      {idea.thesis && (
        <div className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">Thesis</h3>
          <p className="text-sm text-white/60 leading-relaxed italic">{idea.thesis}</p>
        </div>
      )}
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">Venture</h3>
        <p className="text-sm text-white/80 leading-relaxed">{idea.pitch}</p>
      </div>
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">Why now</h3>
        <p className="text-sm text-white/80 leading-relaxed">{idea.why_now}</p>
      </div>
      {idea.synthesis && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">How each dimension shaped this</h3>
          <div className="space-y-1.5">
            {(Object.keys(DIMENSIONS) as DimKey[]).map((dim) => (
              <div key={dim} className="flex gap-3 text-sm">
                <span className={`shrink-0 font-medium ${DIMENSIONS[dim].header}`}>
                  {DIMENSIONS[dim].label.split(" ")[0]}
                </span>
                <span className="text-white/60">{idea.synthesis![dim]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">Scores</h3>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2">
          {(Object.keys(DIMENSIONS) as DimKey[]).map((dim) => (
            <div key={dim} className="space-y-1">
              <span className={`text-xs ${DIMENSIONS[dim].header}`}>{DIMENSIONS[dim].label}</span>
              <ScoreBar score={idea.scores[dim]} bar={DIMENSIONS[dim].bar} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState<"generate" | "history">("generate");
  const [selected, setSelected] = useState<Record<DimKey, string[]>>({
    technical: [],
    economic: [],
    strategic: [],
    symbolic: [],
  });
  const [customOptions, setCustomOptions] = useState<Record<DimKey, string[]>>({
    technical: [],
    economic: [],
    strategic: [],
    symbolic: [],
  });
  const [customInput, setCustomInput] = useState<Record<DimKey, string>>({
    technical: "",
    economic: "",
    strategic: "",
    symbolic: "",
  });
  const [loading, setLoading] = useState(false);
  const [idea, setIdea] = useState<IdeaCard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedIdea[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  function saveToHistory(card: IdeaCard, signals: Record<DimKey, string[]>) {
    const entry: SavedIdea = {
      ...card,
      id: crypto.randomUUID(),
      savedAt: Date.now(),
      signals,
    };
    setHistory((prev) => {
      const next = [entry, ...prev];
      persistHistory(next);
      return next;
    });
  }

  function deleteFromHistory(id: string) {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id);
      persistHistory(next);
      return next;
    });
    if (expanded === id) setExpanded(null);
  }

  function exportHistory() {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "startup-ideas.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importHistory(file: File) {
    try {
      const imported = JSON.parse(await file.text());
      if (!Array.isArray(imported)) throw new Error();
      setHistory((prev) => {
        const known = new Set(prev.map((i) => i.id));
        const next = [
          ...imported.filter((i: SavedIdea) => i?.id && i?.name && !known.has(i.id)),
          ...prev,
        ].sort((a, b) => b.savedAt - a.savedAt);
        persistHistory(next);
        return next;
      });
      setImportError(null);
    } catch {
      setImportError("Could not read that file — expected a JSON export from this app.");
    }
  }

  function restoreSignals(signals: Record<DimKey, string[]>) {
    setSelected(signals);
    setTab("generate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addCustomOption(dim: DimKey) {
    const value = customInput[dim].trim();
    if (!value) return;
    const alreadyExists = [...DIMENSIONS[dim].options, ...customOptions[dim]].includes(value);
    if (!alreadyExists) {
      setCustomOptions((prev) => ({ ...prev, [dim]: [...prev[dim], value] }));
    }
    setSelected((prev) => ({
      ...prev,
      [dim]: prev[dim].includes(value) ? prev[dim] : [...prev[dim], value],
    }));
    setCustomInput((prev) => ({ ...prev, [dim]: "" }));
  }

  function removeCustomOption(dim: DimKey, option: string) {
    setCustomOptions((prev) => ({ ...prev, [dim]: prev[dim].filter((o) => o !== option) }));
    setSelected((prev) => ({ ...prev, [dim]: prev[dim].filter((o) => o !== option) }));
  }

  function toggle(dim: DimKey, option: string) {
    setSelected((prev) => {
      const current = prev[dim];
      return {
        ...prev,
        [dim]: current.includes(option)
          ? current.filter((o) => o !== option)
          : [...current, option],
      };
    });
  }

  const totalSelected = Object.values(selected).reduce((n, arr) => n + arr.length, 0);

  function randomize() {
    const randomSelection = {} as Record<DimKey, string[]>;
    for (const dim of Object.keys(DIMENSIONS) as DimKey[]) {
      const opts = [...DIMENSIONS[dim].options];
      const count = 2 + Math.floor(Math.random() * 2);
      const picks: string[] = [];
      while (picks.length < count) {
        const i = Math.floor(Math.random() * opts.length);
        picks.push(opts.splice(i, 1)[0]);
      }
      randomSelection[dim] = picks;
    }
    return randomSelection;
  }

  async function generate(overrideSelected?: Record<DimKey, string[]>) {
    const payload = overrideSelected ?? selected;
    setLoading(true);
    setError(null);
    setIdea(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          recent: history.slice(0, 8).map(({ name, pitch }) => ({ name, pitch })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setIdea(data);
      saveToHistory(data, payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-12 max-w-6xl mx-auto">
      <div className="flex items-end justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Startup Idea Generator</h1>
          <p className="mt-2 text-white/40 text-sm">
            Select signals across the four dimensions, then generate a startup idea at their intersection.
          </p>
        </div>
        <div className="flex gap-1 bg-white/5 rounded-lg p-1 text-sm">
          <button
            onClick={() => setTab("generate")}
            className={`px-4 py-1.5 rounded-md font-medium transition-all ${
              tab === "generate" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
            }`}
          >
            Generate
          </button>
          <button
            onClick={() => setTab("history")}
            className={`px-4 py-1.5 rounded-md font-medium transition-all flex items-center gap-2 ${
              tab === "history" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"
            }`}
          >
            History
            {history.length > 0 && (
              <span className="text-xs bg-white/10 rounded-full px-1.5 py-0.5">{history.length}</span>
            )}
          </button>
        </div>
      </div>

      {tab === "generate" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {(Object.keys(DIMENSIONS) as DimKey[]).map((dim) => {
              const d = DIMENSIONS[dim];
              return (
                <div key={dim} className={`rounded-xl border border-white/8 ${d.bg} p-5`}>
                  <h2 className={`text-xs font-semibold uppercase tracking-widest mb-4 ${d.header}`}>
                    {d.label}
                  </h2>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {d.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => toggle(dim, opt)}
                        className={`text-xs rounded-full px-3 py-1 transition-all cursor-pointer ${
                          selected[dim].includes(opt) ? d.pillActive : d.pill
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                    {customOptions[dim].map((opt) => (
                      <span
                        key={opt}
                        className={`text-xs rounded-full pl-3 pr-1.5 py-1 flex items-center gap-1.5 cursor-pointer transition-all ${
                          selected[dim].includes(opt) ? d.pillActive : d.pill
                        }`}
                      >
                        <span onClick={() => toggle(dim, opt)}>{opt}</span>
                        <button
                          onClick={() => removeCustomOption(dim, opt)}
                          className="opacity-50 hover:opacity-100 leading-none"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => { e.preventDefault(); addCustomOption(dim); }}
                    className="flex gap-2 mt-1"
                  >
                    <input
                      type="text"
                      value={customInput[dim]}
                      onChange={(e) => setCustomInput((prev) => ({ ...prev, [dim]: e.target.value }))}
                      placeholder="Add custom signal…"
                      className="flex-1 text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 focus:outline-none focus:border-white/25"
                    />
                    <button
                      type="submit"
                      disabled={!customInput[dim].trim()}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white/8 text-white/50 hover:bg-white/12 hover:text-white/80 disabled:opacity-30 transition-all"
                    >
                      Add
                    </button>
                  </form>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center gap-3 mb-10">
            <button
              onClick={() => generate()}
              disabled={loading || totalSelected === 0}
              className="relative px-8 py-3 rounded-xl bg-white text-black font-semibold text-sm tracking-tight transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/90 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Generating…
                </span>
              ) : (
                `Generate idea${totalSelected > 0 ? ` (${totalSelected} signal${totalSelected !== 1 ? "s" : ""})` : ""}`
              )}
            </button>
            <button
              onClick={() => { const picks = randomize(); setSelected(picks); generate(picks); }}
              disabled={loading}
              className="px-6 py-3 rounded-xl border border-white/15 text-white/60 font-semibold text-sm tracking-tight transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:border-white/30 hover:text-white/90 active:scale-95"
            >
              Feeling lucky
            </button>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {idea && (
            <div className="rounded-xl border border-white/10 bg-white/4 p-7 space-y-6">
              <h2 className="text-2xl font-bold text-white">{idea.name}</h2>
              <IdeaDetail idea={idea} />
            </div>
          )}
        </>
      )}

      {tab === "history" && (
        <div className="space-y-3">
          <div className="flex justify-end gap-2">
            {history.length > 0 && (
              <button
                onClick={exportHistory}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/8 text-white/50 hover:bg-white/12 hover:text-white/80 transition-all"
              >
                Export JSON
              </button>
            )}
            <label className="text-xs px-3 py-1.5 rounded-lg bg-white/8 text-white/50 hover:bg-white/12 hover:text-white/80 transition-all cursor-pointer">
              Import JSON
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) importHistory(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {importError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {importError}
            </div>
          )}
          {history.length === 0 && (
            <div className="text-center py-24 text-white/30 text-sm">
              No ideas saved yet — generate one first.
            </div>
          )}
          {history.map((entry) => (
            <div key={entry.id} className="rounded-xl border border-white/8 bg-white/3 overflow-hidden">
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-semibold text-white truncate">{entry.name}</span>
                  <div className="hidden sm:flex gap-2">
                    {(Object.keys(DIMENSIONS) as DimKey[]).map((dim) => (
                      <span key={dim} className={`text-xs font-mono ${DIMENSIONS[dim].header}`}>
                        {dim.slice(0, 2).toUpperCase()}{entry.scores[dim]}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <span className="text-xs text-white/30">
                    {new Date(entry.savedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteFromHistory(entry.id); }}
                    className="text-white/20 hover:text-red-400 transition-colors text-lg leading-none"
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              </div>

              {expanded === entry.id && (
                <div className="px-5 pb-5 border-t border-white/6 pt-5 space-y-5">
                  <IdeaDetail idea={entry} />
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-white/30">Signals used</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(DIMENSIONS) as DimKey[]).flatMap((dim) =>
                        entry.signals[dim].map((s) => (
                          <span key={`${dim}-${s}`} className={`text-xs rounded-full px-2.5 py-0.5 ${DIMENSIONS[dim].pill}`}>
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => restoreSignals(entry.signals)}
                    className="text-xs text-white/40 hover:text-white/70 transition-colors underline underline-offset-2"
                  >
                    Restore these signals
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
