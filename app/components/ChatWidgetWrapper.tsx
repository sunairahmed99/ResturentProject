"use client";

import { usePathname } from "next/navigation";
import ChatWidget from "./ChatWidget";

export default function ChatWidgetWrapper() {
  const pathname = usePathname();

  // Admin pages par chat widget mat dikhao
  if (pathname?.startsWith("/admin")) return null;

  return <ChatWidget />;
}
