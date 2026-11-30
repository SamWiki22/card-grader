import { useState } from "react";

// Footer email signup → /api/subscribe (saved in Supabase; export from admin).
export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState(""); // hidden field: bots fill it, people don't
  const [state, setState] = useState(""); // "" | "busy" | "done" | error text
  async function submit(e) {
    e.preventDefault();
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, hp }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Couldn’t sign you up. Try again.");
      setState("done");
    } catch (err) { setState(err.message); }
  }
  if (state === "done") return <p className="news-done">You’re on the list. Watch your inbox for drops.</p>;
  return (
    <form className="news-form" onSubmit={submit}>
      <input className="input" type="email" required placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} aria-label="Email address" autoComplete="email" />
      <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} aria-hidden="true" />
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "…" : "Sign up"}</button>
      {state && state !== "busy" && <p className="error small">{state}</p>}
    </form>
  );
}
