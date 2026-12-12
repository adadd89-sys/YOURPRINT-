"use client";

import { useEffect, useState } from "react";


export function AdminOnlyCard() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const initData =
      window.Telegram?.WebApp?.initData ||
      sessionStorage.getItem("yourprint_telegram_init_data") ||
      "";

    if (!initData) return;

    fetch("/api/admin", {
      method: "GET",
      headers: { "x-telegram-init-data": initData },
      cache: "no-store"
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ isAdmin?: boolean }>;
      })
      .then((data) => setIsAdmin(data?.isAdmin === true))
      .catch(() => setIsAdmin(false));
  }, []);

  if (!isAdmin) return null;

  return (
    <a className="admin-row" href="/admin">
      <span>Администрирование<small>Управление заказами и магазином</small></span>
      <b aria-hidden="true">→</b>
    </a>
  );
}
