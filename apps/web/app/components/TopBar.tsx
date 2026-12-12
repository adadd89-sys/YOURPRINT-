import Link from "next/link";
import { Icon } from "./Icon";

export function TopBar({ title }: { title: string }) {
  return (
    <header className="screen-bar">
      <Link className="icon-button" href="/" aria-label="На главную"><Icon name="back" /></Link>
      <h2>{title}</h2>
    </header>
  );
}
