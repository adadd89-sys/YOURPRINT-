"use client";

import { FormEvent, useEffect, useState } from "react";

const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Universal"];
const acceptedExtensions = [".png", ".jpg", ".jpeg", ".webp", ".pdf", ".svg", ".tif", ".tiff", ".psd", ".ai"];
const maxFileSize = 15 * 1024 * 1024;
const maxFiles = 5;

export function OrderForm() {
  const [artworkType, setArtworkType] = useState<"READY" | "CREATE_NEW">("READY");
  const [productName, setProductName] = useState("Футболка");
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [delivery,setDelivery]=useState("Согласовать в Telegram");
  const [description, setDescription] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(()=>{const q=new URLSearchParams(window.location.search);const title=q.get("product");if(title){setProductName(title.slice(0,100));setDescription("Готовое изделие: "+title.slice(0,100));}},[]);

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const selected = Array.from(fileList);
    const combined = [...files, ...selected];
    if (combined.length > maxFiles) {
      setMessage(`Можно прикрепить не более ${maxFiles} файлов.`);
      return;
    }
    const invalid = selected.find((file) =>
      file.size > maxFileSize ||
      !acceptedExtensions.some((extension) => file.name.toLowerCase().endsWith(extension))
    );
    if (invalid) {
      setMessage(`Файл «${invalid.name}» не подходит. Проверьте формат и размер до 15 МБ.`);
      return;
    }
    setFiles(combined);
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");

    try {
      const initData = window.Telegram?.WebApp?.initData;
      if (!initData) throw new Error("Откройте Mini App через Telegram.");

      const body = new FormData();
      body.set("initData", initData);
      body.set("artworkType", artworkType);
      body.set("productName", productName);
      body.set("size", size);
      body.set("quantity", String(quantity));
      body.set("description", [description, "Получение: "+delivery].filter(Boolean).join("\n"));
      body.set("promoCode", promoCode);
      files.forEach((file) => body.append("files", file, file.name));

      const response = await fetch("/api/orders", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось отправить заказ.");

      const fileNote = result.warning
        ? ` ${result.warning}`
        : files.length ? ` Файлы (${files.length}) переданы администраторам.` : "";
      const promoNote = result.promo ? ` Промокод ${result.promo.code} применён: скидка ${result.promo.discountPct}%.` : "";
      setMessage(`Заявка №${result.order.number} отправлена!${promoNote} Мы свяжемся с вами в Telegram для уточнения деталей и стоимости.${fileNote}`);
      setDescription("");
      setPromoCode("");
      setFiles([]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Произошла ошибка.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="order-form" id="order-form" onSubmit={submit}>
      <div className="form-heading">
        <h2>Расскажите, что напечатать</h2>
      </div>

      <fieldset>
        <legend>Макет</legend>
        <div className="choice-grid">
          <button type="button" className={artworkType === "READY" ? "choice active" : "choice"} onClick={() => setArtworkType("READY")}>
            <strong>У меня есть макет</strong><small>Прикрепите готовый файл</small>
          </button>
          <button type="button" className={artworkType === "CREATE_NEW" ? "choice active" : "choice"} onClick={() => setArtworkType("CREATE_NEW")}>
            <strong>Нужен дизайн</strong><small>Помогите создать изображение</small>
          </button>
        </div>
      </fieldset>

      <label className="field-label">Что печатаем?
        <input value={productName} onChange={e => setProductName(e.target.value)} maxLength={100} required />
      </label>

      <div className="field-label">Размер<div className="studio-sizes">{sizes.map(item=><button type="button" key={item} aria-pressed={size===item} onClick={()=>setSize(item)}>{item}</button>)}</div></div>

      <div className="field-label">Количество<div className="studio-stepper"><button type="button" aria-label="Уменьшить" onClick={()=>setQuantity(q=>Math.max(1,q-1))}>−</button><output>{quantity}</output><button type="button" aria-label="Увеличить" onClick={()=>setQuantity(q=>Math.min(100,q+1))}>+</button></div></div>

      <div className="upload-field">
        <span className="field-label">Файлы макета</span>
        <label className="upload-drop">
          <strong>＋ Прикрепить файлы</strong>
          <small>До 5 файлов, каждый до 15 МБ</small>
          <small>PNG, JPG, WEBP, PDF, SVG, TIFF, PSD, AI</small>
          <input
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.webp,.pdf,.svg,.tif,.tiff,.psd,.ai"
            onChange={(event) => {
              addFiles(event.target.files);
              event.currentTarget.value = "";
            }}
          />
        </label>
        {files.length > 0 && (
          <ul className="selected-files">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                <span>{file.name}<small>{(file.size / 1024 / 1024).toFixed(1)} МБ</small></span>
                <button type="button" aria-label={`Удалить ${file.name}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}>×</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="field-label">Промокод
        <input value={promoCode} onChange={e => setPromoCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} maxLength={32} placeholder="Если есть, введите код" autoCapitalize="characters" />
        <small className="promo-hint">Скидка будет подтверждена при оформлении заказа.</small>
      </label>

      <label className="field-label">Комментарий к заказу
        <textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={1500} rows={4} placeholder={artworkType === "READY" ? "Опишите макет, расположение и пожелания." : "Опишите идею, стиль, надписи и пожелания."} />
      </label>

      <fieldset className="studio-delivery"><legend>Получение заказа</legend><div className="studio-filters">{["Согласовать в Telegram","Доставка","Самовывоз"].map(d=><button type="button" key={d} aria-pressed={delivery===d} onClick={()=>setDelivery(d)}>{d}</button>)}</div><p className="form-footnote">Доступность, стоимость доставки и способ оплаты подтвердит менеджер.</p></fieldset>
      <button className="submit-order" type="submit" disabled={sending}>
        {sending ? "ОТПРАВЛЯЕМ…" : "ОТПРАВИТЬ ЗАЯВКУ ↗"}
      </button>
      {message && <p className="form-message" role="status">{message}</p>}
      <p className="form-footnote">Стоимость и сроки подтвердим в Telegram после уточнения деталей.</p>
    </form>
  );
}
