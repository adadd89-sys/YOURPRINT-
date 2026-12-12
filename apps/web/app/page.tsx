import Link from "next/link";
import {AdminOnlyCard} from "./components/AdminOnlyCard";
import {Splash} from "./components/Splash";
import {StudioProduct} from "./components/StudioProduct";
import {StudioCatalog} from "./components/StudioCatalog";
import {TelegramSession} from "./components/TelegramSession";
import {Icon,type IconName} from "./components/Icon";
const actions:{href:string;label:string;icon:IconName}[]=[{href:"/catalog",label:"Каталог",icon:"shirt"},{href:"/order",label:"Заказ",icon:"plus"},{href:"/contacts",label:"Контакты",icon:"chat"},{href:"#how-it-works",label:"О нас",icon:"info"}];
export default function HomePage(){return <main className="page home studio-home"><Splash/>
 <header className="studio-header"><Link href="/profile" aria-label="Профиль"><Icon name="list"/></Link><strong className="studio-wordmark">YOURPRINT</strong><Link href="/contacts" aria-label="Контакты"><Icon name="chat"/></Link></header>
 <section className="studio-hero"><div className="studio-orbit"/><StudioProduct kind="tee" variant={1} className="hero-left"/><StudioProduct kind="hoodie" className="hero-center"/><StudioProduct kind="sweatshirt" variant={0} className="hero-right"/><div className="studio-hero-copy"><small>YOUR IDEA. YOUR PRINT.</small><h1>ОДЕЖДА<br/>С ТВОИМ ПРИНТОМ</h1><p>Футболки · Худи · Свитшоты</p></div></section>
 <Link className="cta studio-primary" href="/designer">Создать свой принт →</Link><nav className="studio-actions">{actions.map(a=><Link href={a.href} key={a.href}><Icon name={a.icon}/><span>{a.label}</span></Link>)}</nav>
 <nav className="studio-actions showcase-actions"><Link href="/ready-products"><Icon name="shirt"/><span>Готовые изделия</span></Link><Link href="/reviews"><Icon name="chat"/><span>Отзывы</span></Link></nav><div className="studio-section-title"><h2>Популярные изделия</h2><Link href="/catalog">Все →</Link></div><StudioCatalog compact/>
 <section id="how-it-works" className="studio-info"><h2>От идеи до готовой вещи</h2><p>Выбери изделие, добавь свой принт в 3D-конструкторе и отправь макет. Стоимость и сроки согласуем в Telegram.</p></section><TelegramSession/><AdminOnlyCard/></main>}