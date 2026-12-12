"use client";

import { useEffect, useState } from "react";
import { Coin } from "./Coin";
import { GarmentBackground } from "./GarmentBackground";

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
      <GarmentBackground />
      <div className="splash-stage"><Coin size={260} /></div>
      <p className="slogan"><b>Твоя идея</b><span>Твой принт</span></p>
      <button type="button" className="cta" onClick={start}>Начать</button>
    </section>
  );
}
