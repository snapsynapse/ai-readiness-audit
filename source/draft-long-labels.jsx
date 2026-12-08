// src/App.jsx
import React, { useMemo, useState } from "react"

// No external deps. Inline SVG radar.

const QUESTIONS = [
  { id: "data-access", dim: "Data Health", metric: "Access", prompt: "How easily can people access needed data?", scale: [
      { v: 4, emoji: "🤠", label: "Wild west, free access everywhere" },
      { v: 3, emoji: "🎯", label: "Easy, reliable access when needed" },
      { v: 2, emoji: "🤨", label: "Export possible, but pretty clunky" },
      { v: 1, emoji: "🤸🏾‍♂️", label: "It's the Copy-Paste Olympics here" },
      { v: 0, emoji: "🥺", label: "Total lockdown and begging IT for mercy" },
    ] },
  { id: "data-structure", dim: "Data Health", metric: "Structure", prompt: "How consistent and documented is core data?", scale: [
      { v: 4, emoji: "🧩", label: "Extensible core ontology makes it all interoperable" },
      { v: 3, emoji: "📚", label: "Recently overhauled, mostly consistent for now" },
      { v: 2, emoji: "🤡", label: "Siloed data, inconsistent formats" },
      { v: 1, emoji: "📊", label: "Spreadsheets make our world go 'round" },
      { v: 0, emoji: "🌀", label: "Nobody really knows what’s where" },
    ] },
  { id: "flow-clarity", dim: "Workflow Integrity", metric: "Clarity", prompt: "How clear stable are workflows?", scale: [
      { v: 4, emoji: "🛣️", label: "Clear and stable, full speed ahead" },
      { v: 3, emoji: "📄", label: "Documented, mostly followed" },
      { v: 2, emoji: "🚧", label: "Messy, lots of patches and workarounds" },
      { v: 1, emoji: "❄️", label: "Every team does things differently" },
      { v: 0, emoji: "😈", label: "Workflows? Nope, all chaos here!" },
    ] },
  { id: "flow-impact", dim: "Workflow Integrity", metric: "Impact", prompt: "If AI were to be dropped into your workflow today, what would happen?", scale: [
      { v: 4, emoji: "🚀", label: "Amplify clarity" },
      { v: 3, emoji: "📈", label: "Help efficiency" },
      { v: 2, emoji: "⚖️", label: "Break even (noise = gains)" },
      { v: 1, emoji: "🔥", label: "Accelerate chaos" },
      { v: 0, emoji: "💥", label: "Instant implosion" },
    ] },
  { id: "human-skills", dim: "Human Capability", metric: "Skills", prompt: "Think of 3 people you work with most often. How strong are their AI skills?", scale: [
      { v: 4, emoji: "😎", label: "They are confident & creative with AI" },
      { v: 3, emoji: "🤓", label: "They are comfortable with real tasks" },
      { v: 2, emoji: "🤨", label: "Basic trial-and-error use" },
      { v: 1, emoji: "🫣", label: "Minimal experience, very hesitant" },
      { v: 0, emoji: "😴", label: "No practical use at all" },
    ] },
  { id: "human-trust", dim: "Human Capability", metric: "Trust", prompt: "Do people act on AI-generated outputs?", scale: [
      { v: 4, emoji: "🤝", label: "Trusted and used" },
      { v: 3, emoji: "🔎", label: "Verified then used" },
      { v: 2, emoji: "🥸", label: "Hesitant use" },
      { v: 1, emoji: "⚠️", label: "Rarely used" },
      { v: 0, emoji: "🙅", label: "Zero trust, ignored completely" },
    ] },
  { id: "gov-policy", dim: "Governance & Safety", metric: "Policy", prompt: "How clear and enforced are AI policies?", scale: [
      { v: 4, emoji: "🛡️", label: "Clear, enforced, known to all" },
      { v: 3, emoji: "📜", label: "Policies exist, mostly followed" },
      { v: 2, emoji: "🧐", label: "Case-by-case judgment call" },
      { v: 1, emoji: "💬", label: "Pinged decisions on gut feel" },
      { v: 0, emoji: "🕳️", label: "No rules, it's a free-for-all" },
    ] },
  { id: "gov-account", dim: "Governance & Safety", metric: "Accountability", prompt: "When AI makes a mistake, who fixes and how?", scale: [
      { v: 4, emoji: "🏛️", label: "Clear ownership, accountability, and process" },
      { v: 3, emoji: "💪", label: "Mostly handled by AI user, with some gaps" },
      { v: 2, emoji: "🤷", label: "Dependent on who noticed the problem" },
      { v: 1, emoji: "👉", label: "Finger-pointing after problem is noticed" },
      { v: 0, emoji: "⛔️", label: "No accountability at all" },
    ] },
  { id: "strat-success", dim: "Strategic Alignment", metric: "Success", prompt: "How well does your org define AI success?", scale: [
      { v: 4, emoji: "🎯", label: "Definition shared org-wide" },
      { v: 3, emoji: "🪢", label: "Mostly aligned, some variation" },
      { v: 2, emoji: "📊", label: "Loosely tied to AI outcomes" },
      { v: 1, emoji: "✨", label: "Shiny demos, little linkage" },
      { v: 0, emoji: "🦨", label: "No shared definition of AI success" },
    ] },
  { id: "strat-outcomes", dim: "Strategic Alignment", metric: "Outcomes", prompt: "Does AI drive results today?", scale: [
      { v: 4, emoji: "💰", label: "Yes, proven results" },
      { v: 3, emoji: "📈", label: "Some early success indicators" },
      { v: 2, emoji: "⚖️", label: "Neutral or inconclusive impacts" },
      { v: 1, emoji: "🎭", label: "Dramatic demos for optics only" },
      { v: 0, emoji: "🤥", label: "No measurable outcomes" },
    ] },
]

const axisLabel = (q) => `${q.dim.split(" ")[0]}-${q.metric}`

function useCarousel(total) {
  const [index, setIndex] = useState(0)
  const next = () => setIndex((i) => Math.min(total - 1, i + 1))
  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const goto = (i) => setIndex(Math.max(0, Math.min(total - 1, i)))
  return { index, next, prev, goto }
}

function recommendations(scores) {
  const byDim = {}
  QUESTIONS.forEach((q) => {
    const v = scores[q.id] ?? 0
    if (!byDim[q.dim]) byDim[q.dim] = { total: 0, count: 0 }
    byDim[q.dim].total += v
    byDim[q.dim].count += 1
  })
  const entries = Object.entries(byDim).map(([dim, { total, count }]) => ({ dim, avg: total / count }))
  entries.sort((a, b) => a.avg - b.avg)

  const recs = []
  entries.forEach(({ dim, avg }) => {
    if (dim === "Data Health") {
      if (avg < 1.5) recs.push("Prioritize a system of record and stabilize schemas across teams. Add basic governance for exports and lineage.")
      else if (avg < 2.5) recs.push("Map key data domains and reduce one high-friction export path. Document definitions for shared metrics.")
      else recs.push("Tighten interoperability and add lightweight metadata policies to prep for agents.")
    }
    if (dim === "Workflow Integrity") {
      if (avg < 1.5) recs.push("Stop AI pilots until core business workflows are mapped and validated. Remove workarounds and set a single source of truth.")
      else if (avg < 2.5) recs.push("Run one value-stream mapping session and eliminate two recurring patches first. Then consider adding AI.")
      else recs.push("Automate one stable subprocess, adding guardrails for exceptions.")
    }
    if (dim === "Human Capability") {
      if (avg < 1.5) recs.push("Run hands-on Integrator sessions with real tasks. Define safe-to-try challenges per team.")
      else if (avg < 2.5) recs.push("Create playbooks for 3 high-value use cases. Track before/after: cycle time and error rates.")
      else recs.push("Recognize peer champions. Treat prompts like production code. Prepare for tool-use and agent handoffs.")
    }
    if (dim === "Governance & Safety") {
      if (avg < 1.5) recs.push("Publish one simple and global AI policy: allowed data, forbidden data, escalation path. Assign one owner.")
      else if (avg < 2.5) recs.push("Codify review for high-risk tasks and add audit logs. Define rollback for AI errors.")
      else recs.push("Automate policy checks and add red-team tests for prompts and data flows.")
    }
    if (dim === "Strategic Alignment") {
      if (avg < 1.5) recs.push("Define two clear business outcomes for AI this quarter. Kill any vanity demos.")
      else if (avg < 2.5) recs.push("Tie each AI pilot to a KPI and target delta. Share wins and misses often.")
      else recs.push("Scale proven pilots with budget and owners. Add quarterly review of risks and returns.")
    }
  })
  return recs
}

function VerticalSlider({ value, onChange, scale }) {
  return (
    <div style={{ display: "grid", gridTemplateRows: "repeat(5,1fr)", gap: 12 }}>
      {scale.map((s) => (
        <button
          key={s.v}
          onClick={() => onChange(s.v)}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 16,
            border: "1px solid",
            borderColor: value === s.v ? "#111" : "#e5e7eb",
            color: value === s.v ? "#fff" : "#111",
            background: value === s.v ? "#111" : "#fff",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            textAlign: "left",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 20, marginRight: 8 }} aria-hidden>{s.emoji}</span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{s.label}</span>
          <span style={{ fontSize: 12, opacity: 0.7 }}>{s.v}</span>
        </button>
      ))}
    </div>
  )
}

function QuestionCard({ q, value, onAnswer }) {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
      <div style={{ marginBottom: 6, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: "#6b7280" }}>{q.dim} • {q.metric}</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>{q.prompt}</h2>
      <VerticalSlider value={value} onChange={onAnswer} scale={q.scale} />
    </div>
  )
}

function RadarView({ scores }) {
  const size = 480; const cx = size/2; const cy = size/2; const R = size*0.38
  const data = QUESTIONS.map((q, i) => {
    const val = scores[q.id] ?? 0 // 0..4
    const frac = val / 4 // 0..1
    const angle = -Math.PI/2 + (i / QUESTIONS.length) * Math.PI * 2 // start at top
    const x = cx + Math.cos(angle) * R * frac
    const y = cy + Math.sin(angle) * R * frac
    const ex = cx + Math.cos(angle) * (R + 20)
    const ey = cy + Math.sin(angle) * (R + 20)
    return { id: q.id, axis: axisLabel(q), val, angle, x, y, ex, ey, emoji: q.scale.find(s=>s.v===val)?.emoji || "" }
  })

  const polyPoints = data.map(d => `${d.x},${d.y}`).join(" ")

  const rings = [0.25, 0.5, 0.75, 1]

  return (
    <div style={{ width: "100%", maxWidth: 840, margin: "0 auto" }}>
      <svg viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", height: "auto", background: "transparent" }}>
        {QUESTIONS.map((q, i) => {
          const angle = -Math.PI/2 + (i / QUESTIONS.length) * Math.PI * 2
          const x = cx + Math.cos(angle) * R
          const y = cy + Math.sin(angle) * R
          return <line key={q.id} x1={cx} y1={cy} x2={x} y2={y} stroke="#e5e7eb" />
        })}
        {rings.map((r, idx) => (
          <circle key={idx} cx={cx} cy={cy} r={R*r} fill="none" stroke="#e5e7eb" />
        ))}
        <polygon points={polyPoints} fill="#11182733" stroke="#111827" strokeWidth={2} />
        {data.map((d, i) => (
          <text key={i} x={d.x} y={d.y} textAnchor="middle" dominantBaseline="central" fontSize="18">{d.emoji}</text>
        ))}
        {data.map((d, i) => (
          <text key={`l-${i}`} x={d.ex} y={d.ey} textAnchor="middle" fontSize="10" fill="#374151">{d.axis}</text>
        ))}
      </svg>
    </div>
  )
}

export default function App() {
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const { index, next, prev, goto } = useCarousel(QUESTIONS.length + 1)
  const [email, setEmail] = useState("")
  const allAnswered = QUESTIONS.every((q) => typeof answers[q.id] === "number")

  const handleAnswer = (id, v) => {
    setAnswers((a) => ({ ...a, [id]: v }))
    if (index < QUESTIONS.length - 1) next()
    else goto(QUESTIONS.length)
  }

  const recs = useMemo(() => (allAnswered ? recommendations(answers) : []), [allAnswered, answers])

  const slideStyle = { width: `${(QUESTIONS.length + 1) * 100}%`, transform: `translateX(-${index * (100 / (QUESTIONS.length + 1))}%)`, display: "flex", transition: "transform 400ms ease" }
  const paneStyle = { width: `${100 / (QUESTIONS.length + 1)}%`, padding: "0 16px", flexShrink: 0 }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#f9fafb,#e5e7eb)", color: "#111" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "16px 16px", display: "flex", justifyContent: "space-between" }}>
        <div style={{ fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "#4b5563" }}>AI Readiness Audit v1</div>
        <div style={{ fontSize: 12, color: "#6b7280" }}>Signals & Subtractions • SNAP • Aggregated Intelligence</div>
      </div>

      <div style={{ position: "relative", overflow: "hidden" }}>
        <div style={slideStyle}>
          {QUESTIONS.map((q, i) => (
            <div key={q.id} style={paneStyle}>
              <div style={{ maxWidth: 900, margin: "0 auto" }}>
                <QuestionCard q={q} value={answers[q.id]} onAnswer={(v) => handleAnswer(q.id, v)} />
                <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: 0.9 }}>
                  <button onClick={prev} disabled={index===0} style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #e5e7eb", background: "#fff", opacity: index===0?0.4:1 }}>◀ Prev</button>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>{i + 1} / {QUESTIONS.length}</div>
                  <button onClick={next} disabled={index>=QUESTIONS.length} style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #111", background: "#111", color: "#fff", opacity: index>=QUESTIONS.length?0.4:1 }}>Next ▶</button>
                </div>
              </div>
            </div>
          ))}

          <div style={paneStyle}>
            <div style={{ maxWidth: 1000, margin: "0 auto" }}>
              <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Your Readiness Signal</h2>
                {!allAnswered && <p style={{ fontSize: 14, color: "#dc2626", marginBottom: 16 }}>Please answer all questions to view your radar.</p>}
                {allAnswered && <RadarView scores={answers} />}

                <div style={{ marginTop: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Next steps</h3>
                  {allAnswered ? (
                    <div style={{ position: "relative" }}>
                      <ul aria-live="polite" style={{ paddingLeft: 18, display: "grid", gap: 8, filter: submitted ? "none" : "blur(4px)", transition: "filter 200ms ease" }}>
                        {recs.map((r, i) => (<li key={i} style={{ fontSize: 14 }}>{r}</li>))}
                      </ul>
                      {!submitted && (
                        <div aria-hidden style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <div style={{ background: "rgba(255,255,255,0.9)", border: "1px solid #e5e7eb", borderRadius: 12, padding: "10px 14px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", fontSize: 13, color: "#111" }}>
                            🔒 Enter your email to unlock your tailored plan
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p style={{ fontSize: 14, color: "#6b7280" }}>Complete the audit to generate tailored recommendations.</p>
                  )}
                </div>

                <div style={{ marginTop: 16 }}>
                  <label style={{ fontSize: 14, fontWeight: 600 }}>Get your recommendations by email</label>
                  <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                    <input type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} style={{ flex: 1, borderRadius: 12, border: "1px solid #d1d5db", padding: "12px 14px" }} />
                    <button
                      disabled={!allAnswered || !email.includes("@")}
                      onClick={() => setSubmitted(true)}
                      style={{ padding: "12px 16px", borderRadius: 12, border: "1px solid #111", background: "#111", color: "#fff", opacity: (!allAnswered || !email.includes("@"))?0.4:1 }}
                    >Send</button>
                  </div>
                  <p style={{ fontSize: 12, color: "#6b7280", marginTop: 6 }}>Submitting will display a customized plan on this page. Hook up your backend to email the same report.</p>
                </div>
              </div>

              <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: 0.9 }}>
                <button onClick={prev} style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #e5e7eb", background: "#fff" }}>◀ Prev</button>
                <button onClick={() => goto(0)} style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #e5e7eb", background: "#fff" }}>Restart</button>
                <button onClick={() => goto(QUESTIONS.length)} style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid #111", background: "#111", color: "#fff" }}>Results ▶</button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ pointerEvents: "none" }}>
          {index > 0 && (
            <button aria-label="Previous" onClick={prev} style={{ pointerEvents: "auto", position: "fixed", left: 16, top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.8)", borderRadius: 999, boxShadow: "0 6px 16px rgba(0,0,0,0.15)", padding: 8 }}>◀</button>
          )}
          {index < QUESTIONS.length && (
            <button aria-label="Next" onClick={next} style={{ pointerEvents: "auto", position: "fixed", right: 16, top: "50%", transform: "translateY(-50%)", background: "rgba(255,255,255,0.8)", borderRadius: 999, boxShadow: "0 6px 16px rgba(0,0,0,0.15)", padding: 8 }}>▶</button>
          )}
        </div>
      </div>

      <footer style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 16px", fontSize: 12, color: "#6b7280" }}>
        <div>© {new Date().getFullYear()} Snap Synapse • AI Readiness Audit v1</div>
      </footer>
    </div>
  )
}