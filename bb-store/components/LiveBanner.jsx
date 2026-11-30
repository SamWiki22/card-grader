import { createContext, useContext, useEffect, useState } from "react";

// Whether Bear is live on Whatnot (from /api/live), refreshed every couple of minutes.
const LiveContext = createContext(null);
export function LiveProvider({ children }) {
  const [live, setLive] = useState(null);
  useEffect(() => {
    let stop = false;
    const load = () => fetch("/api/live").then(r => (r.ok ? r.json() : null)).then(d => { if (!stop && d) setLive(d); }).catch(() => {});
    load();
    const t = setInterval(load, 120000);
    return () => { stop = true; clearInterval(t); };
  }, []);
  return <LiveContext.Provider value={live}>{children}</LiveContext.Provider>;
}
export const useLive = () => useContext(LiveContext);

// Red "LIVE on Whatnot" strip. Shoppers can hide it for this visit.
export default function LiveBanner({ compact = false }) {
  const live = useLive();
  const [hidden, setHidden] = useState(false);
  useEffect(() => { try { setHidden(sessionStorage.getItem("bb-live-hidden") === live?.link); } catch {} }, [live?.link]);
  if (!live?.live || hidden) return null;
  return (
    <div className={`live-banner${compact ? " compact" : ""}`} role="status">
      <a href={live.link} target="_blank" rel="noopener noreferrer" className="live-banner-link">
        <span className="live-pill"><i />LIVE</span>
        <span className="live-text"><b>Bear is live on Whatnot</b>{live.title ? <span> · {live.title}</span> : null}</span>
        <span className="live-cta">Watch →</span>
      </a>
      <button className="live-x" aria-label="Hide" onClick={() => { setHidden(true); try { sessionStorage.setItem("bb-live-hidden", live.link); } catch {} }}>×</button>
    </div>
  );
}
