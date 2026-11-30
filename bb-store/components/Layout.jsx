import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useCart } from "../lib/cart";
import { useEffect, useRef, useState } from "react";
import { useMe, accessOf } from "../lib/me";
import { centsToMoney, GAMES } from "../lib/shared";
import { SITE, POLICIES } from "../lib/site";
import Newsletter from "./Newsletter";
import TeamLogin, { secretTap } from "./TeamLogin";
import LiveBanner, { useLive } from "./LiveBanner";

export default function Layout({ title, description, children }) {
  const { count, ready } = useCart();
  const live = useLive();
  const me = useMe();
  const access = accessOf(me);
  const [teamLogin, setTeamLogin] = useState(false);
  const router = useRouter();
  const { pathname, query } = router;
  const [games, setGames] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const gamesRef = useRef(null);
  // Close the games menu when the page changes or you tap outside it.
  useEffect(() => { setGames(false); setSearchOpen(false); }, [router.asPath]);
  useEffect(() => {
    if (!games) return;
    const off = e => { if (gamesRef.current && !gamesRef.current.contains(e.target)) setGames(false); };
    const esc = e => e.key === "Escape" && setGames(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [games]);
  function search(e) {
    e.preventDefault();
    const term = q.trim();
    router.push({ pathname: "/shop", query: term ? { q: term } : {} });
  }
  const fullTitle = title ? `${title} · Bearded Bear TCG` : "Bearded Bear TCG — Singles & Sealed";
  const preActive = pathname === "/shop" && query.avail === "preorder";
  const active = c => (pathname === "/shop" && query.category === c && !preActive ? "nav-link active" : "nav-link");

  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="description" content={description || "Trading card singles and sealed product from Bearded Bear TCG — Pokémon, One Piece, Magic, Dragon Ball and more."} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:image" content="/logo.png" />
      </Head>
      <header className="site-header">
        <LiveBanner />
        <AnnouncementBar />
        <div className="wrap header-row">
          <Link href="/" className="brand" onClick={e => secretTap(e, () => setTeamLogin(true))}>
            <img src="/logo.png" alt="" width="44" height="44" />
            <span>Bearded Bear <b>TCG</b></span>
          </Link>
          <form className={`header-search${searchOpen ? " open" : ""}`} role="search" onSubmit={search}>
            <input className="input" type="search" placeholder="Search cards, sets, sealed…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search the store" enterKeyHint="search" />
            <button className="header-search-go" aria-label="Search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
          </form>
          <button className="icon-button search-toggle" aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen(o => !o)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
          <nav className="nav">
            <Link href="/" className={pathname === "/" ? "nav-link active" : "nav-link"}>Home</Link>
            <div className="games-menu" ref={gamesRef}>
              <button className={`nav-link games-toggle${games ? " active" : ""}`} aria-expanded={games} aria-haspopup="true" onClick={() => setGames(g => !g)}>Shop by game <span aria-hidden="true">▾</span></button>
              {games && (
                <div className="games-panel" role="menu">
                  {GAMES.filter(g => g.id !== "other").map(g => (
                    <div key={g.id} className="games-col">
                      <Link href={`/shop?game=${g.id}`} className="games-name" role="menuitem">{g.label}</Link>
                      <Link href={`/shop?game=${g.id}&category=singles`} role="menuitem">Singles</Link>
                      <Link href={`/shop?game=${g.id}&category=sealed`} role="menuitem">Sealed</Link>
                      <Link href={`/shop?game=${g.id}&category=sealed&avail=preorder`} role="menuitem">Pre-orders</Link>
                    </div>
                  ))}
                  <div className="games-col games-all">
                    <Link href="/shop" className="games-name" role="menuitem">Everything</Link>
                    <Link href="/shop?category=sealed&avail=preorder" role="menuitem">All pre-orders</Link>
                    <Link href="/shop?category=sealed" role="menuitem">All sealed</Link>
                    <Link href="/packs" role="menuitem">Virtual packs</Link>
                  </div>
                </div>
              )}
            </div>
            <Link href="/shop?category=singles" className={active("singles")}>Singles</Link>
            <Link href="/shop?category=sealed" className={active("sealed")}>Sealed</Link>
            <Link href="/shop?category=sealed&avail=preorder" className={preActive ? "nav-link active" : "nav-link"}>Pre-orders</Link>
            <Link href="/packs" className={pathname.startsWith("/packs") ? "nav-link active nav-packs" : "nav-link nav-packs"}>Packs</Link>
            {live?.live && <a href={live.link} target="_blank" rel="noopener noreferrer" className="nav-link nav-live"><i />Live</a>}
            {access.staff && <Link href="/admin/store" className={pathname.startsWith("/admin") ? "nav-link active" : "nav-link"}>{access.admin ? "Admin" : "Inventory"}{me.new_customer_offers ? ` (${me.new_customer_offers})` : ""}</Link>}
            {access.owner && <Link href="/admin/team" className={pathname === "/admin/team" ? "nav-link active" : "nav-link"}>Team</Link>}
            {me.team && !me.user && <button className="nav-link link-button" onClick={me.signOut} title={`Signed in as ${me.team.username}`}>Sign out</button>}
            {me.user && <Link href="/vault" className={pathname === "/vault" ? "nav-link active" : "nav-link"}>Vault</Link>}
          </nav>
          {me.user && <Link href="/vault" className="bal-chip" title="Pack balance">{centsToMoney(me.balance_cents)}</Link>}
          <Link href="/cart" className="cart-button" aria-label={`Cart, ${count} items`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>
            <span className="cart-label">Cart</span>
            {ready && count > 0 && <span className="cart-count">{count}</span>}
          </Link>
        </div>
      </header>
      <main>{children}</main>
      {teamLogin && <TeamLogin onClose={() => setTeamLogin(false)} />}
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-about">
            <div className="brand"><img src="/logo.png" alt="" width="40" height="40" /> Bearded Bear <b>TCG</b></div>
            <p className="muted small">Singles, sealed and pre-orders for Pokémon, Dragon Ball, One Piece, Magic and more. Virtual packs with real cards, and we buy your cards.</p>
            {(SITE.socials.length > 0 || live?.url) && (
              <div className="footer-socials">
                {SITE.socials.map(s => <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
                {live?.url && <a href={live.url} target="_blank" rel="noopener noreferrer">Whatnot</a>}
              </div>
            )}
          </div>
          <nav className="footer-col" aria-label="Shop">
            <h3>Shop</h3>
            <Link href="/shop?category=singles">Singles</Link>
            <Link href="/shop?category=sealed">Sealed</Link>
            <Link href="/shop?category=sealed&avail=preorder">Pre-orders</Link>
            <Link href="/packs">Virtual packs</Link>
            <Link href="/sell">Sell your cards</Link>
            {live?.url && <a href={live.url} target="_blank" rel="noopener noreferrer">Watch Bear on Whatnot ↗</a>}
          </nav>
          <nav className="footer-col" aria-label="Help">
            <h3>Help</h3>
            {POLICIES.map(p => <Link key={p.slug} href={`/policies/${p.slug}`}>{p.label}</Link>)}
            <Link href="/packs/rules">Pack rules &amp; odds</Link>
          </nav>
          <div className="footer-col footer-contact">
            <h3>Contact</h3>
            {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
            {SITE.phone && <a href={`tel:${SITE.phone.replace(/[^0-9+]/g, "")}`}>{SITE.phone}</a>}
            {SITE.hours && <span className="muted small">{SITE.hours}</span>}
            {SITE.pickup && <span className="muted small">Pickup: {SITE.pickupName}<br />{SITE.pickupAddress}</span>}
          </div>
          <div className="footer-col footer-news">
            <h3>Drops &amp; restocks</h3>
            <p className="muted small">New releases, pre-orders and restocks, straight to your inbox. No spam.</p>
            <Newsletter />
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} Bearded Bear TCG</span>
          <span className="footer-legal"><Link href="/policies/privacy">Privacy</Link> · <Link href="/policies/terms">Terms</Link> · <span>Secure checkout by Stripe</span></span>
        </div>
      </footer>
    </>
  );
}

// Thin bar above the header: free shipping, pickup, pre-orders. Rotates on phones.
function AnnouncementBar() {
  const items = [
    SITE.freeShipMin > 0 && { text: `Free tracked shipping on orders $${SITE.freeShipMin}+` },
    SITE.pickup && { text: `Free local pickup · ${SITE.pickupName.split(",")[0]}` },
    { text: "Pre-orders open — lock in new releases", href: "/shop?category=sealed&avail=preorder" },
  ].filter(Boolean);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI(n => (n + 1) % items.length), 4500);
    return () => clearInterval(t);
  }, [items.length]);
  return (
    <div className="announce" role="note">
      <div className="wrap announce-row">
        {items.map((it, n) => {
          const body = <>{it.text}{it.href ? " →" : ""}</>;
          return it.href
            ? <Link key={n} href={it.href} className={`announce-item${n === i ? " on" : ""}`}>{body}</Link>
            : <span key={n} className={`announce-item${n === i ? " on" : ""}`}>{body}</span>;
        })}
      </div>
    </div>
  );
}
