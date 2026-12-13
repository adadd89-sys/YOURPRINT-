"use client";

import { useEffect, useRef, useState } from "react";

type Design = {
  garment: string;
  color: string;
  layers: { file: File; placement: string }[];
  previews: File[];
};
type StudioWindow = Window & { exportDesign?: () => Promise<Design> };
type SwipeControl = {
  isVerticalSwipesEnabled?: boolean;
  disableVerticalSwipes?: () => void;
  enableVerticalSwipes?: () => void;
  expand?: () => void;
};

export function PrintDesigner() {
  const frame = useRef<HTMLIFrameElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState("");
  const [design, setDesign] = useState<Design>();
  const [formats, setFormats] = useState<string[]>([]);
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const kind = new URLSearchParams(location.search).get("garment");
    setSrc("/print-studio.html?garment=" + (kind === "hoodie" || kind === "sweatshirt" ? kind : "tee"));
    const tg = window.Telegram?.WebApp as SwipeControl | undefined;
    const restore = tg?.isVerticalSwipesEnabled !== false;
    tg?.expand?.();
    tg?.disableVerticalSwipes?.();
    return () => { if (restore) tg?.enableVerticalSwipes?.(); };
  }, []);

  async function review() {
    const studio = frame.current?.contentWindow as StudioWindow | null;
    setBusy(true);
    setDesign(undefined);
    setMessage("");
    dialog.current?.showModal();
    try {
      if (!studio?.exportDesign) throw new Error("Редактор загружается. Попробуйте ещё раз.");
      const next = await studio.exportDesign();
      setDesign(next);
      setFormats(next.layers.map(() => "По макету"));
    } catch (e) {
      setMessage((e as Error).message);
    } finally { setBusy(false); }
  }

  async function send() {
    if (!design || busy) return;
    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) { setMessage("Откройте мини-приложение через Telegram."); return; }
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("initData", initData);
      form.set("artworkType", "CREATE_NEW");
      form.set("productName", design.garment);
      form.set("size", size);
      form.set("quantity", String(quantity));
      const lines = design.layers.map(({file, placement}, i) => {
        form.append("files", file, "print-" + (i+1) + "-" + file.name.slice(-90));
        return "Принт " + (i+1) + " · " + formats[i] + " · " + placement;
      });
      for (const file of design.previews) form.append("files", file, file.name);
      form.set("description", ["Конструктор YOURPRINT · " + design.color, ...lines, comment.trim()].join("\n"));
      const response = await fetch("/api/orders", { method:"POST", body:form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось отправить заявку.");
      setMessage("Заявка №" + result.order.number + " отправлена! Стоимость подтвердим после проверки. " + (result.warning || ""));
      setDesign(undefined);
      setComment("");
    } catch (e) {
      setMessage((e as Error).message);
    } finally { setBusy(false); }
  }

  return <section className="print-studio">
    {src && <iframe ref={frame} src={src} title="3D-конструктор YOURPRINT" />}
    <button className="designer-submit" disabled={busy} onClick={review}>Перейти к расчёту →</button>
    <dialog ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}}>
      <div className="designer-controls designer-order-details">
        <button disabled={busy} className="studio-return" onClick={()=>dialog.current?.close()}>← Вернуться в редактор</button>
        {design && <>
          <h3>{design.garment} · Заявка на расчёт</h3>
          <div className="designer-fields">
            <label className="designer-label">Размер одежды
              <select value={size} onChange={e=>setSize(e.target.value)}>
                {["XS","S","M","L","XL","XXL","XXXL"].map(v=><option key={v}>{v}</option>)}
              </select>
            </label>
            <label className="designer-label">Количество
              <input type="number" min="1" max="100" value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(100,Math.floor(Number(e.target.value)||1))))} />
            </label>
          </div>
          {design.layers.map((item,i)=><label className="designer-label" key={i}>
            Принт {i+1} · {item.file.name.slice(-38)}
            <select value={formats[i]} onChange={e=>setFormats(formats.map((v,j)=>i===j?e.target.value:v))}>
              <option>По макету</option><option>A5</option><option>A4</option><option>A3</option>
            </select>
          </label>)}
          <label className="designer-label">Комментарий
            <textarea rows={3} maxLength={700} value={comment} onChange={e=>setComment(e.target.value)} />
          </label>
          <small>Передадим оригиналы, развёртку и текущий ракурс. Размеры печати согласуем перед изготовлением.</small>
          <button className="designer-submit" disabled={busy} onClick={send}>Отправить макет на расчёт ↗</button>
        </>}
        <div role="status">{busy ? (design ? "Отправляем…" : "Готовим макет…") : message}</div>
      </div>
    </dialog>
  </section>;
}
