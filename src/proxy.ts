import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 calls this file "proxy.ts". On Next.js 15 or older, rename it to "middleware.ts".
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and anything with a file extension (/assets/*, favicon, etc.)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
