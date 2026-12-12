"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { Garment3D } from "./Garment3D";

const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const printFormats = { A5: { width: 14.8, height: 21 }, A4: { width: 21, height: 29.7 }, A3: { width: 29.7, height: 42 } } as const;
const garments = [
  { id: "Футболка", label: "Футболка", shape: "tee" },
  { id: "Худи", label: "Худи", shape: "hoodie" },
  { id: "Свитшот", label: "Свитшот", shape: "sweatshirt" }
] as const;

export function PrintDesigner() {
  const [garment, setGarment] = useState("Футболка");
  const [color, setColor] = useState("#eeeeeb");
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [printFormat, setPrintFormat] = useState<keyof typeof printFormats>("A4");
  const [position, setPosition] = useState(48);
  const [rotation, setRotation] = useState(0);
  const [horizontal, setHorizontal] = useState(0);
  const [placement, setPlacement] = useState("По центру груди");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!image) { setPreviewUrl(""); return; }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      setMessage("Загрузите PNG, JPG или WEBP размером до 15 МБ.");
      return;
    }
    setImage(file);
    setMessage("");
  }

  async function createOrder() {
    if (!image) { setMessage("Сначала загрузите изображение для принта."); return; }
    const initData = window.Telegram?.WebApp?.initData;
    if (!initData) { setMessage("Откройте Mini App через Telegram."); return; }
    setSending(true);
    setMessage("");
    try {
      const form = new FormData();
      form.set("initData", initData);
      form.set("artworkType", "CREATE_NEW");
      form.set("productName", garment);
      form.set("size", size);
      form.set("quantity", String(quantity));
      form.set("description", [
        "ЗАКАЗ ИЗ КОНСТРУКТОРА ПРИНТОВ",
        `Цвет изделия: ${color}`,
        `Расположение: ${placement}`,
        `Формат принта: ${printFormat} — ${printFormats[printFormat].width} × ${printFormats[printFormat].height} см (ширина × высота)`,
        `Положение принта: ${position}%`,
        `Горизонтальное смещение: ${horizontal}%`,
        `Поворот: ${rotation}°`,
        comment.trim()
      ].filter(Boolean).join("\n"));
      form.append("files", image, image.name);
      const response = await fetch("/api/orders", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось отправить заявку.");
      setMessage(`Заявка №${result.order.number} отправлена! Макет и параметры переданы менеджеру в Telegram. Стоимость подтвердим после проверки.`);
      setImage(null);
      setComment("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Произошла ошибка.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="designer-section" id="designer">
      <div className="designer-heading">
        <span className="section-kicker">01 / КОНСТРУКТОР</span>
        <h2>Создай свой принт</h2>
        <p>Загрузи изображение, выбери одежду и настрой расположение принта. Мы получим макет и свяжемся с тобой для подтверждения.</p>
      </div>

      <div className="designer-layout">
        <div className="designer-preview-wrap">
          <div className="designer-preview">
            <Garment3D garment={garment} color={color} previewUrl={previewUrl} placement={placement} position={position} width={printFormats[printFormat].width} height={printFormats[printFormat].height} rotation={rotation} horizontal={horizontal}/>
          </div>
          <p className="designer-preview-note">Объёмный предварительный вид. Точное размещение и размер согласуем перед печатью.</p>
        </div>

        <div className="designer-controls">
          <label className="designer-label">1. Выбери изделие
            <div className="garment-options">
              {garments.map((item) => <button type="button" key={item.id} className={garment === item.id ? "garment-option active" : "garment-option"} onClick={() => setGarment(item.id)}>{item.label}</button>)}
            </div>
          </label>

          <label className="designer-label">2. Цвет изделия
            <div className="color-options">
              {[{ value: "#eeeeeb", name: "Белый" }, { value: "#222222", name: "Чёрный" }, { value: "#777b80", name: "Серый" }, { value: "#243b55", name: "Синий" }, { value: "#754b3b", name: "Коричневый" }].map((item) => <button type="button" key={item.value} title={item.name} aria-label={item.name} className={color === item.value ? "color-option active" : "color-option"} style={{ background: item.value }} onClick={() => setColor(item.value)} />)}
            </div>
          </label>

          <label className="designer-label">3. Загрузить изображение
            <span className="designer-upload">＋ {image ? "Заменить изображение" : "Выбрать изображение"}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} />
            </span>
            <small className="designer-help">{image ? image.name : "PNG, JPG или WEBP · до 15 МБ"}</small>
          </label>

          <label className="designer-label">Расположение
            <select value={placement} onChange={(e) => setPlacement(e.target.value)}>
              <option>По центру груди</option><option>Слева на груди</option><option>Спина</option><option>На левом плече</option><option>На правом плече</option><option>На рукаве</option>
            </select>
          </label>

          <div className="designer-label">4. Формат принта
            <div className="print-format-options">
              {(Object.keys(printFormats) as (keyof typeof printFormats)[]).map((format) => <button type="button" key={format} className={printFormat === format ? "print-format-option active" : "print-format-option"} onClick={() => setPrintFormat(format)}><strong>{format}</strong><small>{printFormats[format].width} × {printFormats[format].height} см</small></button>)}
            </div>
          </div>
          <label className="designer-label">Положение по высоте · {position}%
            <input type="range" min="25" max="72" value={position} onChange={(e) => setPosition(Number(e.target.value))} />
          </label>

          <label className="designer-label">Смещение по горизонтали · {horizontal}%
            <input type="range" min="-30" max="30" value={horizontal} onChange={e=>setHorizontal(Number(e.target.value))}/>
          </label>
          <label className="designer-label">Поворот · {rotation}°
            <input type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(Number(e.target.value))}/>
          </label>
          <div className="designer-fields">
            <label className="designer-label">Размер одежды
              <select value={size} onChange={(e) => setSize(e.target.value)}>{sizes.map((value) => <option key={value}>{value}</option>)}</select>
            </label>
            <label className="designer-label">Количество
              <input type="number" min="1" max="100" value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} />
            </label>
          </div>
          <label className="designer-label">Комментарий
            <textarea rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Например: принт должен быть матовым..." />
          </label>
          <button type="button" className="designer-submit" onClick={() => void createOrder()} disabled={sending}>{sending ? "ОТПРАВЛЯЕМ…" : "ОТПРАВИТЬ МАКЕТ НА РАСЧЁТ ↗"}</button>
          {message && <p className="designer-message" role="status">{message}</p>}
        </div>
      </div>
    </section>
  );
}
