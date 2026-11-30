import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useCart } from "../lib/cart";
import { useState } from "react";
import { useMe, accessOf } from "../lib/me";
import { centsToMoney } from "../lib/shared";
import TeamLogin, { secretTap } from "./TeamLogin";
import LiveBanner, { useLive } from "./LiveBanner";

export default function Layout({ title, description, children }) {
  const { count, ready } = useCart();
  const live = useLive();
  const me = useMe();
  const access = accessOf(me);
  const [teamLogin, setTeamLogin] = useState(false);
  const { pathname, query } = useRouter();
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
        <div className="wrap header-row">
          <Link href="/" className="brand" onClick={e => secretTap(e, () => setTeamLogin(true))}>
            <img src="/logo.png" alt="" width="44" height="44" />
            <span>Bearded Bear <b>TCG</b></span>
          </Link>
          <nav className="nav">
            <Link href="/" className={pathname === "/" ? "nav-link active" : "nav-link"}>Home</Link>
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
        <div className="wrap footer-row">
          <div className="brand muted"><img src="/logo.png" alt="" width="32" height="32" /> Bearded Bear TCG</div>
          <div className="footer-links">
            <Link href="/shop?category=singles">Singles</Link>
            <Link href="/shop?category=sealed">Sealed</Link>
            <Link href="/packs">Packs</Link>
            <Link href="/sell">Sell your cards</Link>
            <Link href="/packs/rules">Pack rules &amp; odds</Link>
            <Link href="/cart">Cart</Link>
            {live?.url && <a href={live.url} target="_blank" rel="noopener noreferrer">Bear on Whatnot ↗</a>}
          </div>
          <div className="muted small">© {new Date().getFullYear()} Bearded Bear TCG</div>
        </div>
      </footer>
    </>
  );
}
