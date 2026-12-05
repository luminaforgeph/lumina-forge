export const BUSINESS_EMAIL = "luminaforge.ph@gmail.com";
export const WHATSAPP_NUMBER = "2348084678160";
export const WHATSAPP_MESSAGE = "Hello Lumina Forge, I'd like to discuss a project.";

export function buildGmailComposeUrl(subject: string, body: string) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: BUSINESS_EMAIL,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
