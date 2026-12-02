import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Finds ./src/i18n/request.ts automatically
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Security headers, CSP and caching move here in a later step (replaces .htaccess)
};

export default withNextIntl(nextConfig);
