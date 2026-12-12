"use client";

import { useEffect, useState } from "react";
import { StudioProduct } from "./StudioProduct";
import { GarmentBackground } from "./GarmentBackground";

const seenKey = "yourprint_splash_v2_seen";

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
      <div className="studio-splash-brand"><strong className="studio-wordmark">YOURPRINT</strong><small>ДИЗАЙН · ПЕЧАТЬ · ОДЕЖДА</small></div><div className="splash-stage studio-splash-stage"><div className="studio-orbit"/><StudioProduct kind="hoodie" className="studio-splash-garment"/></div>
      <p className="studio-splash-title">СОЗДАВАЙ<br/>СВОЙ СТИЛЬ</p><p className="studio-splash-sub">ОДЕЖДА С ТВОИМ ДИЗАЙНОМ</p>
      <button type="button" className="cta" onClick={start}>Начать</button>
    </section>
  );
}
