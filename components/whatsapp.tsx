"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { trackWhatsappClick } from "@/lib/analytics";
import { WHATSAPP_URL, whatsappUrl } from "@/lib/whatsapp";
import { useContent } from "./locale-provider";

// Every WhatsApp link opens with a message that says it comes from the website and, on a service or project page,
// which one. The team reads it in the chat, with no codes and no data about the visitor.
const PageNamesContext = createContext<Readonly<Record<string, string>>>({});

/** `names` maps a path ("/es/naming/") to the name the message shows. Pages that are not listed get the general message. */
export function WhatsappProvider({ names, children }: { names: Readonly<Record<string, string>>; children: ReactNode }) {
  // Counts clicks on any WhatsApp link in one place. The footer's floating photos are not links and report their own.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.href.startsWith(WHATSAPP_URL)) {
        trackWhatsappClick();
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return <PageNamesContext.Provider value={names}>{children}</PageNamesContext.Provider>;
}

/** The WhatsApp link for the current page: "talk" about a brand (default), or meet the "team". */
export function useWhatsappHref(topic: "talk" | "team" = "talk"): string {
  const names = useContext(PageNamesContext);
  const pathname = usePathname() ?? "/";
  const { whatsapp } = useContent().ui;
  const page = names[pathname.endsWith("/") ? pathname : `${pathname}/`];
  return whatsappUrl(`${whatsapp.from(page)} ${whatsapp[topic]}`);
}
