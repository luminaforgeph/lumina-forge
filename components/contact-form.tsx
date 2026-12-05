"use client";
import {useState} from "react";
import {ArrowUpRight} from "lucide-react";
import {buildGmailComposeUrl} from "@/lib/contact";

export function ContactForm(){
  const[error,setError]=useState("");
  function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setError("");
    const values=new FormData(e.currentTarget);
    const name=String(values.get("name")||"").trim();
    const email=String(values.get("email")||"").trim();
    const phone=String(values.get("phone")||"").trim();
    const message=String(values.get("message")||"").trim();
    if(!email&&!phone){setError("Please provide either an email address or a phone number so we can reach you.");return;}
    if(phone&&phone.replace(/\\D/g,"").length<7){setError("Please enter a valid phone number, or leave it blank and provide your email.");return;}
    const body=[
      "New website enquiry — Lumina Forge",
      "",
      "Name: "+name,
      "Email: "+(email||"Not provided"),
      "Phone / WhatsApp: "+(phone||"Not provided"),
      "",
      "Message:",
      message,
    ].join("\\n");
    window.location.assign(buildGmailComposeUrl("New Lumina Forge enquiry — "+name,body));
  }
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
    {error&&<p className="form-message" role="alert">{error}</p>}
    <div className="form-controls"><button className="button button-primary" type="submit">Continue to Gmail <ArrowUpRight size={16}/></button></div>
    <p className="form-hint">Gmail will open with your message addressed to Lumina Forge. Review it and press Send to deliver your enquiry.</p>
  </form>;
}
