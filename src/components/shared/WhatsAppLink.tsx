"use client";

import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/config/site";
import { track, trackPixel, type TrackParams } from "@/lib/analytics";
import { buildWaHref } from "@/lib/whatsapp";

interface WhatsAppLinkProps {
  message: string;
  placement: string;
  eventName?: "whatsapp_click" | "generate_lead";
  pixelEvent?: "Contact" | "Lead";
  extraTrackParams?: TrackParams;
  id?: string;
  className?: string;
  openInNewTab?: boolean;
  children: React.ReactNode;
}

export function WhatsAppLink({
  message,
  placement,
  eventName = "whatsapp_click",
  pixelEvent = "Contact",
  extraTrackParams,
  id,
  className,
  openInNewTab = false,
  children,
}: WhatsAppLinkProps) {
  const [href, setHref] = useState(`https://wa.me/${SITE_CONFIG.whatsapp}`);

  useEffect(() => {
    setHref(buildWaHref(message));
  }, [message]);

  return (
    <a
      id={id}
      href={href}
      target={openInNewTab ? "_blank" : undefined}
      rel={openInNewTab ? "noopener noreferrer" : undefined}
      data-wa={placement}
      className={className}
      onClick={(e) => {
        const nextHref = buildWaHref(message);
        e.currentTarget.href = nextHref;
        setHref(nextHref);
        track(eventName, { placement, ...extraTrackParams });
        trackPixel(pixelEvent);
      }}
    >
      {children}
    </a>
  );
}
