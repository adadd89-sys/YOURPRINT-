"use client";

import { useEffect, useState } from "react";
import { Wordmark } from "./Wordmark";

const seenKey = "yourprint_splash_seen";

export function Splash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(seenKey)) setVisible(false);
    } catch { /* storage may be unavailable */ }
  }, []);

  if (!visible) return null;

  function start() {
    try { sessionStorage.setItem(seenKey, "1"); } catch { /* storage may be unavailable */ }
    setVisible(false);
  }

  return (
    <section className="splash">
      <img src="/art/splash.svg" alt="" />
      <Wordmark />
      <p>Твоя идея. Твой принт.</p>
      <button type="button" className="cta" onClick={start}>Начать</button>
    </section>
  );
}
