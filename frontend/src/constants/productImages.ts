/**
 * Maps menu item names to their corresponding static product image paths.
 * Images are served from /assets/generated/ as static assets.
 */
export const PRODUCT_IMAGES: Record<string, string> = {
  "Kesarvati": "/assets/generated/kesarvati.dim_400x300.png",
  "Gulab Jamun": "/assets/generated/gulab-jamun.dim_400x300.png",
  "Rasgulla": "/assets/generated/rasgulla.dim_400x300.png",
  "Kaccha Gola": "/assets/generated/kaccha-gola.dim_400x300.png",
  "Doodh Laddu": "/assets/generated/doodh-laddu.dim_400x300.png",
  "Samosa": "/assets/generated/samosa.dim_400x300.png",
  "Chilly Potato": "/assets/generated/chilly-potato.dim_400x300.png",
  // New sweets items
  "Kaju Pista Roll": "/assets/generated/kaju-pista-roll.dim_400x300.png",
  "Desi Ghee Son Papdi": "/assets/generated/desi-ghee-son-papdi.dim_400x300.png",
  "Kaju Kalash": "/assets/generated/kaju-kalash.dim_400x300.png",
  "Mathura Peda": "/assets/generated/mathura-peda.dim_400x300.png",
  "Kaju Katori": "/assets/generated/kaju-katori.dim_400x300.png",
  "Kalakand": "/assets/generated/kalakand.dim_400x300.png",
};

/**
 * Returns the image path for a given menu item name, or undefined if not found.
 */
export function getProductImage(itemName: string): string | undefined {
  return PRODUCT_IMAGES[itemName];
}
