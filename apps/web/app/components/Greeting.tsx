"use client";

import { useEffect, useState } from "react";

// Display only: the name is not used for any access decision.
export function Greeting() {
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      const initData = window.Telegram?.WebApp?.initData || sessionStorage.getItem("yourprint_telegram_init_data") || "";
      const user = JSON.parse(new URLSearchParams(initData).get("user") || "null") as { first_name?: string } | null;
      setName(user?.first_name ?? "");
    } catch { /* greet without a name */ }
  }, []);

  return <h1>{name ? `Привет, ${name}!` : "Привет!"}</h1>;
}
