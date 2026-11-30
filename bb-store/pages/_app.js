import "../styles/globals.css";
import "../styles/packs.css";
import "../styles/app.css";
import { CartProvider } from "../lib/cart";
import { MeProvider } from "../lib/me";
import { LiveProvider } from "../components/LiveBanner";

export default function App({ Component, pageProps }) {
  return (
    <MeProvider>
      <CartProvider>
        <LiveProvider>
          <Component {...pageProps} />
        </LiveProvider>
      </CartProvider>
    </MeProvider>
  );
}
