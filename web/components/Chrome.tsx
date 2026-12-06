"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getConfig } from "@/lib/client";
import { CardsIcon, ChatIcon } from "./Icons";

export function DemoBadge({ strip = false }: { strip?: boolean }) {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    getConfig().then((c) => setDemo(c.demoMode)).catch(() => undefined);
  }, []);
  if (!demo) return null;
  if (strip)
    return (
      <div className="demo-strip" role="note">
        <strong>Demo mode</strong> · canned replies, no AI connected
      </div>
    );
  return (
    <span className="demo-badge" title="No AI key configured: replies are canned examples">
      Demo mode
    </span>
  );
}

export function TopBar({ title, action }: { title?: string; action?: React.ReactNode }) {
  return (
    <header className="topbar">
      <span className="wordmark">{title ?? "the one who remembers"}</span>
      <span className="topbar-right">
        <DemoBadge />
        {action}
      </span>
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottomnav" aria-label="Main">
      <Link href="/discover" className={path.startsWith("/discover") ? "active" : ""}>
        <CardsIcon />
        <span>Discover</span>
      </Link>
      <Link href="/chats" className={path.startsWith("/chats") ? "active" : ""}>
        <ChatIcon />
        <span>Chats</span>
      </Link>
    </nav>
  );
}
