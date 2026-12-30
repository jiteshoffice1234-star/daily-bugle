import crypto from "node:crypto";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/daily-bugle";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jiteshoffice1234-star.github.io/daily-bugle";
const adminPassword = process.env.ADMIN_PASSWORD || "";
const adminHash = adminPassword
  ? crypto.createHash("sha256").update(adminPassword).digest("hex")
  : "";

const nextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_ADMIN_PASSWORD_HASH: adminHash,
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
};

export default nextConfig;
