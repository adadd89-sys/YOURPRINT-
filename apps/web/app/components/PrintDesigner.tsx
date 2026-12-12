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

type Print = {image:File|null;previewUrl:string;printFormat:keyof typeof printFormats;position:number;rotation:number;horizontal:number;placement:string};
const blank=():Print=>({image:null,previewUrl:"",printFormat:"A4",position:48,rotation:0,horizontal:0,placement:"По центру груди"});
export function PrintDesigner() {
  const [garment, setGarment] = useState("Футболка");
  const [color, setColor] = useState("#eeeeeb");
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [prints,setPrints]=useState<Print[]>(()=>[blank(),blank(),blank()]);
  const [selected,setSelected]=useState(0);
  const {image,previewUrl,printFormat,position,rotation,horizontal,placement}=prints[selected];
  function patch(data:Partial<Print>){setPrints(old=>old.map((p,i)=>i===selected?{...p,...data}:p))}
  const setPrintFormat=(v:Print["printFormat"])=>patch({printFormat:v});
  const setPosition=(v:number)=>patch({position:v});
  const setRotation=(v:number)=>patch({rotation:v});
  const setHorizontal=(v:number)=>patch({horizontal:v});
  const setPlacement=(v:string)=>patch({placement:v});
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [tool, setTool] = useState<"position" | "format" | "garment" | "color">("position");
  const [message, setMessage] = useState("");

  useEffect(()=>{const kind=new URLSearchParams(window.location.search).get("garment");const item=garments.find(g=>g.shape===kind);if(item)setGarment(item.id);},[]);



  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      setMessage("Загрузите PNG, JPG или WEBP размером до 15 МБ.");
      return;
    }
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    patch({image:file,previewUrl:URL.createObjectURL(file)});
    setTool("position");
    setMessage("");
  }

  async function createOrder() {
    if (!prints.some(p=>p.image)) { setMessage("Сначала загрузите изображение для принта."); return; }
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
        ...prints.flatMap((p,i)=>p.image?[`Принт ${i+1}: print-${i+1}-${p.image.name.slice(-100)}`,`Зона: ${p.placement}; формат: ${p.printFormat} (${printFormats[p.printFormat].width} × ${printFormats[p.printFormat].height} см); высота: ${p.position}%; смещение: ${p.horizontal}%; поворот: ${p.rotation}°`]:[]),
        comment.trim().slice(0,400)
      ].filter(Boolean).join("\n"));
      prints.forEach((p,i)=>{if(p.image)form.append("files",p.image,`print-${i+1}-${p.image.name.slice(-100)}`)});
      const response = await fetch("/api/orders", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось отправить заявку.");
      setMessage(`Заявка №${result.order.number} отправлена! Макет и параметры переданы менеджеру в Telegram. Стоимость подтвердим после проверки. ${result.warning||""}`);
      prints.forEach(p=>{if(p.previewUrl)URL.revokeObjectURL(p.previewUrl)});setPrints([blank(),blank(),blank()]);setSelected(0);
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
        <p>Загрузи до трёх изображений, выбери одежду и настрой расположение принта. Мы получим макет и свяжемся с тобой для подтверждения.</p>
      </div>

      <div className="designer-layout designer-workspace">
        <div className="designer-preview-wrap designer-editor">
          <div className="designer-preview designer-stage">
            <Garment3D garment={garment} color={color} previewUrl={previewUrl} placement={placement} position={position} width={printFormats[printFormat].width} height={printFormats[printFormat].height} rotation={rotation} horizontal={horizontal} prints={prints.filter(p=>p.image).map(p=>({...p,...printFormats[p.printFormat]}))}/>
            <label className="designer-quick-upload" aria-label="Загрузить или заменить принт">
              <span>{image ? "↻ Заменить" : "+ Принт"}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage}/>
            </label>
            <div className="designer-face-switch" aria-label="Сторона изделия">
              <button type="button" aria-pressed={placement!=="Спина"} onClick={()=>setPlacement("По центру груди")}>Перед</button>
              <button type="button" aria-pressed={placement==="Спина"} onClick={()=>setPlacement("Спина")}>Спина</button>
            </div>
          </div>
          <div className="studio-sizes" aria-label="Выбор принта">{prints.map((p,i)=><button type="button" key={i} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{p.image?"✓ ":"+"} Принт {i+1}</button>)}{image&&<button type="button" onClick={()=>{URL.revokeObjectURL(previewUrl);patch({image:null,previewUrl:""})}}>Удалить</button>}</div>
          <div className="designer-tool-tabs" aria-label="Инструменты конструктора">
            {([{id:"position",icon:"↔",label:"Положение"},{id:"format",icon:"□",label:"Размер"},{id:"garment",icon:"♧",label:"Одежда"},{id:"color",icon:"◉",label:"Цвет"}] as const).map(item=><button type="button" key={item.id} aria-pressed={tool===item.id} onClick={()=>setTool(item.id)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}
          </div>
          <div className="designer-tool-panel">
            {tool==="position" && <>
              <div className="designer-tool-header"><label className="designer-label">Зона печати
                <select value={placement} onChange={e=>setPlacement(e.target.value)}><option>По центру груди</option><option>Слева на груди</option><option>Спина</option><option>На левом плече</option><option>На правом плече</option><option>На рукаве</option></select>
              </label><button className="designer-reset" type="button" onClick={()=>{setPosition(48);setHorizontal(0);setRotation(0);}}>Сброс</button></div>
              <label className="designer-slider"><span>Высота</span><input aria-label="Высота принта" type="range" min="25" max="72" value={position} onChange={e=>setPosition(Number(e.target.value))}/><output>{position}%</output></label>
              <label className="designer-slider"><span>Смещение</span><input aria-label="Горизонтальное смещение" type="range" min="-30" max="30" value={horizontal} onChange={e=>setHorizontal(Number(e.target.value))}/><output>{horizontal}%</output></label>
              <label className="designer-slider"><span>Поворот</span><input aria-label="Поворот принта" type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(Number(e.target.value))}/><output>{rotation}°</output></label>
            </>}
            {tool==="format" && <div className="designer-label">Формат принта
              <div className="print-format-options">{(Object.keys(printFormats) as (keyof typeof printFormats)[]).map(format=><button type="button" key={format} aria-pressed={printFormat===format} className={printFormat===format?"print-format-option active":"print-format-option"} onClick={()=>setPrintFormat(format)}><strong>{format}</strong><small>{printFormats[format].width} × {printFormats[format].height} см</small></button>)}</div>
            </div>}
            {tool==="garment" && <div className="designer-label">Выбери изделие
              <div className="garment-options">{garments.map(item=><button type="button" key={item.id} aria-pressed={garment===item.id} className={garment===item.id?"garment-option active":"garment-option"} onClick={()=>setGarment(item.id)}>{item.label}</button>)}</div>
            </div>}
            {tool==="color" && <div className="designer-label">Цвет изделия
              <div className="color-options">{[{value:"#eeeeeb",name:"Белый"},{value:"#222222",name:"Чёрный"},{value:"#777b80",name:"Серый"},{value:"#243b55",name:"Синий"},{value:"#754b3b",name:"Коричневый"}].map(item=><button type="button" key={item.value} title={item.name} aria-label={item.name} aria-pressed={color===item.value} className={color===item.value?"color-option active":"color-option"} style={{background:item.value}} onClick={()=>setColor(item.value)}/>)}</div>
            </div>}
          </div>
          <p className="designer-preview-note">{image?image.name:"PNG, JPG или WEBP · до 15 МБ"} · Размер и размещение согласуем перед печатью.</p>
          {message && !sending && <p className="designer-message" aria-live="polite">{message}</p>}
        </div>
        <div className="designer-controls designer-order-details">
          <h3>Оформление заказа</h3>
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
          {message && <p className="designer-message">{message}</p>}
        </div>
      </div>
    </section>
  );
}
