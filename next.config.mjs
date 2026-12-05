/** @type {import('next').NextConfig} */
// Static export for GitHub Pages. NEXT_PUBLIC_BASE_PATH is "/solvecv" on
// aicodedecode.github.io/solvecv and "" for a custom domain or local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
};
export default nextConfig;
