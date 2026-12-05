import {Mail,MessageCircle} from "lucide-react";

export function FloatingContact(){
  const email=process.env.NEXT_PUBLIC_BUSINESS_EMAIL?.trim();
  const phone=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\\D/g,"");
  if(!email&&!phone)return null;
  const message=encodeURIComponent("Hello Lumina Forge, I'd like to discuss a project.");
  return <nav className="floating-contact" aria-label="Quick contact">
    {phone&&<a className="floating-contact-link floating-contact-whatsapp" href={`https://wa.me/${phone}?text=${message}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Lumina Forge on WhatsApp"><MessageCircle size={19}/><span>WhatsApp</span></a>}
    {email&&<a className="floating-contact-link floating-contact-email" href={`mailto:${email}`} aria-label="Email Lumina Forge"><Mail size={19}/><span>Email</span></a>}
  </nav>;
}
