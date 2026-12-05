export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://aicodedecode.github.io/solvecv";
/** Prefix a root-relative asset path with the GitHub Pages base path. */
export const asset = (p: string) => BASE_PATH + p;
