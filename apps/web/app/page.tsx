import Link from "next/link";
import { AdminOnlyCard } from "./components/AdminOnlyCard";
import { Coin } from "./components/Coin";
import { GarmentBackground } from "./components/GarmentBackground";
import { GarmentCardImage } from "./components/GarmentCardImage";
import { Greeting } from "./components/Greeting";
import { Icon, type IconName } from "./components/Icon";
import { Splash } from "./components/Splash";
import { TelegramSession } from "./components/TelegramSession";

const actions: { href: string; label: string; icon: IconName }[] = [
  { href: "/designer", label: "Макет", icon: "shirt" },
  { href: "/account", label: "Заказы", icon: "list" },
  { href: "#how-it-works", label: "Как это", icon: "info" },
  { href: "/contacts", label: "Контакты", icon: "chat" }
];

const garments = [
  { name: "Футболка", kind: "tee" },
  { name: "Худи", kind: "hoodie" },
  { name: "Свитшот", kind: "sweatshirt" }
];

export default function HomePage() {
  return (
    <main className="page home">
      <Splash />
      <header className="home-coin">
        <GarmentBackground />
        <Coin size={190} />
      </header>
      <section className="greeting">
        <Greeting />
        <p>Печатаем твои идеи на одежде. DTF-печать по готовому макету или с разработкой дизайна.</p>
        <TelegramSession />
      </section>
      <img className="banner" src="/art/banner.svg" alt="" />
      <Link className="cta" href="/order">Оформить заказ →</Link>
      <nav className="quick-actions">
        {actions.map((action) => (
          <Link key={action.href} href={action.href}>
            <span><Icon name={action.icon} /></span>
            {action.label}
          </Link>
        ))}
      </nav>
      <h2 className="home-title">На чём печатаем</h2>
      <div className="garment-cards">
        {garments.map((garment) => (
          <Link key={garment.name} href="/designer">
            <GarmentCardImage kind={garment.kind} />
            <span>{garment.name}</span>
          </Link>
        ))}
      </div>
      <AdminOnlyCard />
      <section className="how-section" id="how-it-works">
        <h2>От идеи до готовой вещи</h2>
        <div className="how-steps">
          <div><b>01</b><strong>Выбери изделие</strong><p>Футболка, худи или свитшот.</p></div>
          <div><b>02</b><strong>Подготовь принт</strong><p>Загрузи свою картинку или отправь готовый макет.</p></div>
          <div><b>03</b><strong>Согласуй заказ</strong><p>Мы уточним детали, стоимость и сроки в Telegram.</p></div>
        </div>
      </section>
    </main>
  );
}
