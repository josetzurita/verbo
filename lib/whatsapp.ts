export const WHATSAPP_URL = "https://wa.me/573183460278";

export function whatsappUrl(message: string): string {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}
