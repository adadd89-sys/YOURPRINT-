"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const tabs: { href: string; label: string; icon: IconName }[] = [
 {href:"/",label:"Главная",icon:"home"},
 {href:"/catalog",label:"Каталог",icon:"shirt"},
 {href:"/designer",label:"Создать",icon:"plus"},
 {href:"/account",label:"Заказы",icon:"list"},
 {href:"/profile",label:"Профиль",icon:"user"}
];

export function TabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav className="tabbar" aria-label="Основное меню">
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} className={(pathname === tab.href ? "active " : "")+(tab.href==="/designer"?"studio-create-tab":"")}>
          <Icon name={tab.icon} />
          <span>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
