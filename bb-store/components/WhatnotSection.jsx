import { useLive } from "./LiveBanner";
import { showTime } from "../lib/shared";

// Home page band: live now, or the next shows, plus a follow button. Uses the server's
// copy first (no flash), then the live copy from the browser.
export default function WhatnotSection({ initial }) {
  const w = useLive() || initial;
  if (!w?.url && !w?.live && !w?.shows?.length) return null;
  return (
    <section className="home-band whatnot-band">
      <div className="wrap section">
        <div className="band-copy">
          <p className="eyebrow">{w.live ? "Live right now" : "Live on Whatnot"}</p>
          <h2>{w.live ? "Bear is live. Pull up a chair." : "Rip along with Bear, live."}</h2>
          <p>Live breaks, box openings and auctions on Whatnot, hosted by Bear. Follow so you get pinged the moment a show starts.</p>
          <div className="hero-ctas whatnot-ctas">
            {w.live && <a className="btn btn-live" href={w.link} target="_blank" rel="noopener noreferrer"><span className="live-pill"><i />LIVE</span>Watch now</a>}
            {w.url && <a className={`btn${w.live ? " btn-ghost" : ""}`} href={w.url} target="_blank" rel="noopener noreferrer">Follow Bear on Whatnot</a>}
          </div>
        </div>
        <div className="show-list">
          {w.live && (
            <a className="show live" href={w.link} target="_blank" rel="noopener noreferrer">
              <span className="show-when"><span className="live-pill"><i />LIVE</span></span>
              <span className="show-title">{w.title || "Live on Whatnot"}</span>
              <span className="show-go">Join →</span>
            </a>
          )}
          {(w.shows || []).map(s => (
            <a key={s.at} className="show" href={s.link || w.url} target="_blank" rel="noopener noreferrer">
              <span className="show-when">{showTime(s.at)}</span>
              <span className="show-title">{s.title}</span>
              <span className="show-go">Set reminder →</span>
            </a>
          ))}
          {!w.live && !(w.shows || []).length && <p className="muted small">No shows scheduled yet. Follow Bear on Whatnot to get notified.</p>}
        </div>
      </div>
    </section>
  );
}
