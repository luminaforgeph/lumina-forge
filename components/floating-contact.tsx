import {Mail,MessageCircle} from "lucide-react";
import {BUSINESS_EMAIL,WHATSAPP_NUMBER,WHATSAPP_MESSAGE} from "@/lib/contact";

export function FloatingContact(){
  const message=encodeURIComponent(WHATSAPP_MESSAGE);
  return <nav className="floating-contact" aria-label="Quick contact">
    <a className="floating-contact-link floating-contact-whatsapp" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Lumina Forge on WhatsApp"><MessageCircle size={19}/><span>WhatsApp</span></a>
    <a className="floating-contact-link floating-contact-email" href={`mailto:${BUSINESS_EMAIL}`} aria-label="Email Lumina Forge"><Mail size={19}/><span>Email</span></a>
  </nav>;
}
