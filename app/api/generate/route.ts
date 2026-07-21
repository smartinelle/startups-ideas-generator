import { NextRequest } from "next/server";

// Simple in-memory rate limit: 10 generations per IP per 5 minutes. Resets on
// server restart; enough to stop a script from draining the OpenRouter account.
const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 10;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 1000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function asSignals(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .slice(0, 10)
    .map((s) => s.slice(0, 100));
}

export async function POST(request: NextRequest) {
  const token = process.env.OPENROUTER_API_KEY;
  if (!token) {
    return Response.json({ error: "OPENROUTER_API_KEY not configured" }, { status: 500 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return Response.json(
      { error: "Rate limit reached — try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const technical = asSignals(body.technical);
  const economic = asSignals(body.economic);
  const strategic = asSignals(body.strategic);
  const symbolic = asSignals(body.symbolic);
  if (!technical.length && !economic.length && !strategic.length && !symbolic.length) {
    return Response.json({ error: "Select at least one signal." }, { status: 400 });
  }

  // History lives in the browser; the client sends its recent ideas so the
  // model can avoid repeating them.
  const recent: unknown[] = Array.isArray(body.recent) ? body.recent.slice(0, 8) : [];
  const recentNames = recent
    .filter(
      (i): i is { name: string; pitch: string } =>
        typeof i === "object" && i !== null &&
        typeof (i as { name?: unknown }).name === "string" &&
        typeof (i as { pitch?: unknown }).pitch === "string"
    )
    .map((i) => `- ${i.name.slice(0, 60)}: ${i.pitch.slice(0, 80)}…`)
    .join("\n");

  const avoidBlock = recentNames
    ? `\nRECENTLY GENERATED IDEAS (do not repeat or recombine these — your idea must be clearly distinct):\n${recentNames}\n`
    : "";

  const prompt = `You are a startup idea generator with a bias toward specific, non-obvious ideas.
${avoidBlock}
You have been given signals across four strategic dimensions. Each dimension has a precise meaning — do not blur them:

- TECHNICAL FEASIBILITY: which specific capability makes this buildable today (not 5 years ago, not in 5 years)
- ECONOMIC VALUE: which specific, measurable pain or inefficiency this eliminates — who pays, and how much
- STRATEGIC TIMING: observable external conditions creating a window RIGHT NOW — regulatory shifts, cost thresholds crossed, capital flows, incumbent retreat, infrastructure newly available. NOT narratives or aspirations.
- SYMBOLIC IMAGINATION: the civilizational story this startup participates in — what it means for humanity if this succeeds, what deeper human anxiety or aspiration it speaks to. NOT a restatement of timing signals.

TECHNICAL FEASIBILITY: ${technical.join(" · ")}
ECONOMIC VALUE: ${economic.join(" · ")}
STRATEGIC TIMING: ${strategic.join(" · ")}
SYMBOLIC IMAGINATION: ${symbolic.join(" · ")}

Your task: find a non-obvious intersection — not the most literal reading, not the loudest signal. All four dimensions must be genuinely load-bearing: if you removed any one, the idea should change meaningfully.

Output two levels:
1. THESIS — the general insight: what capability meeting what need, at what moment. One or two sentences, no company name yet.
2. VENTURE — the specific application: a named narrow customer, a concrete mechanism or product, a measurable outcome.

Specificity rules for the venture:
- Name a real, narrow customer (e.g. "municipal water utilities in mid-size European cities", not "water companies")
- Name the specific product or mechanism (e.g. "a pipe-crawling acoustic sensor + anomaly dashboard", not "an AI monitoring platform")
- Do not name the idea as a mashup of the signal words

Respond with a JSON object (no markdown, no code fences):
{
  "name": "2-4 word startup name",
  "thesis": "The general insight: what capability meets what need at what moment (1-2 sentences, no company name)",
  "pitch": "Two sentences: first names the exact customer and their specific pain; second describes the specific product/mechanism and the outcome it delivers",
  "why_now": "One paragraph: which signals make this moment uniquely right, with at least one specific data point or recent development",
  "synthesis": {
    "technical": "the specific capability being used and why it's newly viable",
    "economic": "the specific pain being addressed and who bears the cost",
    "strategic": "the observable condition creating the window right now",
    "symbolic": "the civilizational narrative this taps into"
  },
  "scores": {
    "technical": <integer 1-10>,
    "economic": <integer 1-10>,
    "strategic": <integer 1-10>,
    "symbolic": <integer 1-10>
  }
}`;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "anthropic/claude-sonnet-4-5",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    let message = `API error ${res.status}`;
    try {
      const err = await res.json();
      if (err?.error?.message) message = err.error.message;
    } catch {}
    return Response.json({ error: message }, { status: res.status });
  }

  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content ?? "";
  const text = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  try {
    const idea = JSON.parse(text);
    return Response.json(idea);
  } catch {
    return Response.json({ error: "Failed to parse response", raw }, { status: 500 });
  }
}
