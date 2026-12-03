"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";
import { SITE_CONFIG } from "@/config/site";
import { usePathname } from "@/i18n/navigation";
import { beacon } from "@/lib/analytics";

export function AnalyticsScripts() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  // One "view" per page shown, like one per page load on the original static site
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    beacon("view");
  }, [pathname]);

  return (
    <>
      {SITE_CONFIG.ga4Id ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(SITE_CONFIG.ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="qaalp-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${SITE_CONFIG.ga4Id}');`}
          </Script>
        </>
      ) : null}

      {SITE_CONFIG.pixelId ? (
        <Script id="qaalp-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${SITE_CONFIG.pixelId}');fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  );
}
