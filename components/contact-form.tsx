"use client";
import {useState} from "react";
import {ArrowUpRight,Check,LoaderCircle} from "lucide-react";

export function ContactForm(){
  const[busy,setBusy]=useState(false);
  const[done,setDone]=useState(false);
  const[error,setError]=useState("");
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setError("");
    const form=e.currentTarget;
    const values=new FormData(form);
    const email=String(values.get("email")||"").trim();
    const phone=String(values.get("phone")||"").trim();
    if(!email&&!phone){setError("Please provide either an email address or a phone number so we can reach you.");return;}
    if(phone&&phone.replace(/\D/g,"").length<7){setError("Please enter a valid phone number, or leave it blank and provide your email.");return;}
    setBusy(true);
    const payload={name:String(values.get("name")||"").trim(),email,phone,business:"",type:"General enquiry",budget:"",timeline:"",description:String(values.get("message")||"").trim(),extra:"",source:"contact",consent:values.get("consent")==="on",company_website:String(values.get("company_website")||"")};
    try{
      const res=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||"Unable to send this message.");
      setDone(true);
    }catch(err){setError(err instanceof Error?err.message:"Unable to send this message.");}
    finally{setBusy(false);}
  }
  if(done)return <div className="form-success"><span className="success-mark"><Check/></span><div className="eyebrow">MESSAGE SUBMITTED</div><h2>Thank you.</h2><p>Both studio notification services accepted your message for delivery. We&apos;ll be in touch using the contact detail you provided.</p></div>;
  return <form className="quote-form contact-form" onSubmit={submit}>
    <div className="eyebrow">SEND A MESSAGE</div><h2>Tell us what&apos;s on your mind.</h2>
    <div className="form-grid">
      <label>Your name<input name="name" required minLength={2} placeholder="Your name"/></label>
      <label>Email address <span className="optional">OPTIONAL</span><input name="email" type="email" placeholder="you@company.com"/></label>
      <label>Phone / WhatsApp <span className="optional">OPTIONAL</span><input name="phone" inputMode="tel" placeholder="+234..."/></label>
      <label className="full-field">Message<textarea name="message" required minLength={10} rows={5} placeholder="How can we help?"/></label>
    </div>
    <p className="form-hint">Provide an email address or phone number. You can provide both if you prefer.</p>
    <label className="consent-check"><input type="checkbox" name="consent" required/> I agree that Lumina Forge may use these details to respond to my message. See the <a href="/privacy">privacy notice</a>.</label>
    <input className="honeypot" name="company_website" tabIndex={-1} autoComplete="off"/>
    {error&&<p className="form-message" role="alert">{error}</p>}
    <div className="form-controls"><button className="button button-primary" type="submit" disabled={busy}>{busy?<LoaderCircle className="spin"/>:"Send message"} <ArrowUpRight size={16}/></button></div>
  </form>;
}
