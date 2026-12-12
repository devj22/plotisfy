/** Hosts allowed in next.config.ts images.remotePatterns. */
const OPTIMIZED_HOSTS = new Set(["www.plotzify.com", "images.unsplash.com", "i.ibb.co"]);

/**
 * Whether next/image may optimize this URL. Images from any other host are
 * shown as-is (unoptimized) instead of failing to render.
 */
export function canOptimize(src: string): boolean {
  if (!src.startsWith("http")) return src.startsWith("/");
  try {
    return OPTIMIZED_HOSTS.has(new URL(src).hostname);
  } catch {
    return false;
  }
}
