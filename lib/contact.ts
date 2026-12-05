export const BUSINESS_EMAIL = "luminaforge.ph@gmail.com";
export const WHATSAPP_NUMBER = "2348084678160";
export const WHATSAPP_MESSAGE = "Hello Lumina Forge, I'd like to discuss a project.";

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
