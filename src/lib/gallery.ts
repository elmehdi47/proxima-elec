import type { Product } from "./types";

/** Max extra photos per product (the main image is not counted). */
export const MAX_GALLERY_IMAGES = 7;

/**
 * Valid product image sources: https:// links, images uploaded through
 * the admin panel (served by /api/images/[id]), or static assets bundled
 * with the app (e.g. /seed-images/…, /logo.jpg). Blocks javascript:/data:
 * URLs from ever reaching an <img src>.
 */
export const IMAGE_SOURCE_PATTERN =
  /^https?:\/\/[^\s]+|^\/api\/images\/[a-z0-9]+$|^\/[a-z0-9][a-z0-9/_-]*\.(webp|png|jpe?g|gif|svg)$/i;

export function isImageSource(value: string): boolean {
  return IMAGE_SOURCE_PATTERN.test(value);
}

/**
 * Normalize a raw `gallery` JSON value (from Prisma's Json column) into a
 * clean list of image URLs — tolerates legacy/corrupt data.
 */
export function normalizeGallery(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const urls = value.filter(
    (x): x is string => typeof x === "string" && isImageSource(x)
  );
  return urls.length > 0 ? urls.slice(0, MAX_GALLERY_IMAGES) : null;
}

/**
 * All photos of a product for display: the main image first, then the
 * gallery photos (duplicates removed).
 */
export function productImages(
  product: Pick<Product, "image" | "gallery">
): string[] {
  const rest = normalizeGallery(product.gallery) ?? [];
  return [product.image, ...rest.filter((u) => u !== product.image)];
}

/** Serialize a Prisma product row for the API (gallery Json -> string[]). */
export function serializeProduct<T extends { gallery: unknown }>(product: T) {
  return { ...product, gallery: normalizeGallery(product.gallery) };
}
