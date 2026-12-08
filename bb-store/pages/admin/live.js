import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { AdminGate } from "../../components/TeamLogin";
import { useMe, postJSON, accessOf } from "../../lib/me";
import { showTime } from "../../lib/shared";

// Staff: promote Bear's Whatnot shows on the site. "Go live" turns on the red banner
// across the site; it switches itself off after the hours you pick.
export default function LiveAdmin() {
  const me = useMe();
  const [w, setW] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [url, setUrl] = useState("");
  const [go, setGo] = useState({ title: "", link: "", hours: 4 });
  const [show, setShow] = useState({ at: "", title: "", link: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/live");
    const d = await r.json();
    if (!r.ok) return setError(d.error || "Not allowed");
    setError(""); setW(d); setUrl(d.url || "");
  }, []);
  useEffect(() => { if (me.user || me.team) load(); }, [me.user, me.team, load]);

  async function act(body, ok) {
    setBusy(true); setMsg("");
    try { const d = await postJSON("/api/admin/live", body); setW(d); setMsg(ok); return true; }
    catch (e) { setMsg(`Error: ${e.message}`); return false; }
    finally { setBusy(false); }
  }

  if (me.loading) return <Layout title="Whatnot live"><section className="wrap section"><p className="muted">Loading…</p></section></Layout>;
  if (!accessOf(me).staff) return <Layout title="Whatnot live"><AdminGate /></Layout>;

  const liveNow = w?.live && w.liveUntil && Date.parse(w.liveUntil) > Date.now();
  const upcoming = (w?.shows || []).filter(s => Date.parse(s.at) > Date.now() - 3600e3);

  return (
    <Layout title="Whatnot live">
      <section className="wrap section admin live-admin">
        <div className="admin-head">
          <h1 className="page-title">Whatnot live</h1>
          <span className="admin-links"><Link href="/admin/store" className="btn btn-small btn-ghost-dark">← Inventory</Link></span>
        </div>
        <p className="muted">Promote Bear’s Whatnot shows on the website: a red <b>LIVE</b> banner on every page while he’s streaming, plus upcoming shows on the home page.</p>
        {msg && <p className={msg.startsWith("Error") ? "error" : "banner light"}>{msg}</p>}
        {error && <p className="error">{error}</p>}
        {w && w.ready === false && <p className="notice">Run <code>supabase/sealed.sql</code> once in Supabase → SQL Editor to turn this on.</p>}

        {w && <>
          <div className={`live-card${liveNow ? " on" : ""}`}>
            {liveNow ? <>
              <p className="live-state"><span className="live-pill"><i />LIVE</span> on the site until {showTime(w.liveUntil, { hour: "numeric", minute: "2-digit" })}{w.title ? ` · ${w.title}` : ""}</p>
              <div className="live-actions">
                <button className="btn btn-ghost-dark" disabled={busy} onClick={() => act({ action: "go-live", title: w.title, link: w.link, hours: 2 }, "Banner extended by 2 hours from now.")}>Extend 2 hours</button>
                <button className="btn" disabled={busy} onClick={() => act({ action: "end-live" }, "Live banner turned off.")}>End live</button>
              </div>
            </> : <form className="stack" onSubmit={e => { e.preventDefault(); act({ action: "go-live", ...go }, "You’re live on the site! The banner shows on every page."); }}>
              <b>Going live now?</b>
              <input className="input" placeholder="Show title (optional) — e.g. Fusion World FB07 box break" value={go.title} onChange={e => setGo({ ...go, title: e.target.value })} maxLength={120} />
              <input className="input" type="url" placeholder="Link to this show (optional — uses your profile link if blank)" value={go.link} onChange={e => setGo({ ...go, link: e.target.value })} />
              <label className="add-num">Turn the banner off automatically after
                <select className="input" value={go.hours} onChange={e => setGo({ ...go, hours: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 6, 8, 12].map(h => <option key={h} value={h}>{h} hour{h === 1 ? "" : "s"}</option>)}
                </select>
              </label>
              <button className="btn btn-live btn-block" disabled={busy || (!w.url && !go.link)}><span className="live-pill"><i />LIVE</span>Go live on the site</button>
              {!w.url && !go.link && <p className="muted small">Add your Whatnot profile link below first.</p>}
            </form>}
          </div>

          <h2 className="sub-title">Whatnot profile link</h2>
          <form className="live-url" onSubmit={e => { e.preventDefault(); act({ action: "set-url", url }, "Whatnot link saved."); }}>
            <input className="input" type="url" placeholder="https://www.whatnot.com/user/yourname" value={url} onChange={e => setUrl(e.target.value)} />
            <button className="btn" disabled={busy || url === (w.url || "")}>Save</button>
          </form>
          <p className="muted small">Shows as “Follow Bear on Whatnot” on the home page and in the footer.</p>

          <h2 className="sub-title">Upcoming shows</h2>
          <form className="show-form" onSubmit={async e => { e.preventDefault(); if (await act({ action: "add-show", at: new Date(show.at).toISOString(), title: show.title, link: show.link }, "Show added to the home page.")) setShow({ at: "", title: "", link: "" }); }}>
            <label className="add-num">Date &amp; time<input className="input" type="datetime-local" required value={show.at} onChange={e => setShow({ ...show, at: e.target.value })} /></label>
            <label className="add-num">Title<input className="input" placeholder="e.g. Dragon Ball Masters case break" value={show.title} onChange={e => setShow({ ...show, title: e.target.value })} maxLength={120} /></label>
            <label className="add-num">Show link (optional)<input className="input" type="url" placeholder="Whatnot show link" value={show.link} onChange={e => setShow({ ...show, link: e.target.value })} /></label>
            <button className="btn" disabled={busy}>Add show</button>
          </form>
          {upcoming.length ? (
            <ul className="show-admin-list">
              {upcoming.map(s => (
                <li key={s.at}>
                  <span><b>{showTime(s.at)}</b> · {s.title}</span>
                  <button className="link-button" onClick={() => act({ action: "remove-show", at: s.at }, "Show removed.")}>Remove</button>
                </li>
              ))}
            </ul>
          ) : <p className="muted small">No shows scheduled. Add the next few so shoppers can set reminders.</p>}
        </>}
      </section>
    </Layout>
  );
}
