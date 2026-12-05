"use client";
import {useState} from "react";
import {ArrowLeft,ArrowRight,Check,LoaderCircle} from "lucide-react";

const categories=["Business website","Landing page","E-commerce","Portfolio / editorial","Booking system","SaaS / AI","School / clinic","Real estate","Custom digital experience"];
const budgets=["Under ₦250,000","₦250,000 – ₦500,000","₦500,000 – ₦1,000,000","₦1,000,000 – ₦3,000,000","₦3,000,000+","Not sure yet"];

export function QuoteForm(){
  const[step,setStep]=useState(0);
  const[status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
  const[msg,setMsg]=useState("");
  const[form,setForm]=useState({name:"",email:"",phone:"",business:"",type:"",budget:"",timeline:"",description:"",extra:"",consent:false,company_website:""});
  function update(k:keyof typeof form,v:string|boolean){setForm(old=>({...old,[k]:v}));}
  function next(){
    if(step===0){
      const email=form.email.trim();
      const phone=form.phone.trim();
      if(!form.name.trim()){setMsg("Please enter your name.");return;}
      if(!email&&!phone){setMsg("Provide either an email address or a phone number. You can provide both.");return;}
      if(email&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){setMsg("Please enter a valid email address, or leave it blank.");return;}
      if(phone&&phone.replace(/\\D/g,"").length<7){setMsg("Please enter a valid phone number, or leave it blank and provide your email.");return;}
    }
    if(step===1&&(!form.type||form.description.trim().length<10)){setMsg("Choose a project type and add a short description.");return;}
    setMsg("");setStep(s=>Math.min(2,s+1));
  }
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(!form.consent){setMsg("Please confirm the privacy notice before submitting.");return;}
    setStatus("sending");setMsg("");
    try{
      const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,email:form.email.trim(),phone:form.phone.trim(),source:"quote"})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"The enquiry could not be delivered. Please try again.");
      setStatus("success");
    }catch(error){setStatus("error");setMsg(error instanceof Error?error.message:"Unable to submit right now.");}
  }
  if(status==="success")return <div className="form-success"><span className="success-mark"><Check/></span><div className="eyebrow">ENQUIRY DELIVERED</div><h2>Thank you.<br/><span className="gradient-text">We&apos;re on it.</span></h2><p>Your project enquiry has been delivered to the studio by email and WhatsApp. We&apos;ll follow up using the contact detail you provided.</p></div>;
  return <form className="quote-form" onSubmit={submit}>
    <div className="form-topline"><span>PROJECT BRIEF</span><span>0{step+1} / 03</span></div>
    <div className="form-progress"><i style={{width:((step+1)/3*100)+"%"}}/></div>
    {step===0&&<div className="form-step">
      <span className="eyebrow">01 / ABOUT YOU</span><h2>Who are we speaking with?</h2>
      <div className="form-grid">
        <label>Full name<input required value={form.name} onChange={e=>update("name",e.target.value)} placeholder="Your name"/></label>
        <label>Email address <span className="optional">OPTIONAL</span><input type="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="you@company.com"/></label>
        <label>Phone / WhatsApp <span className="optional">OPTIONAL</span><input inputMode="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="+234..."/></label>
        <label>Business name <span className="optional">OPTIONAL</span><input value={form.business} onChange={e=>update("business",e.target.value)} placeholder="Your business"/></label>
      </div>
      <p className="form-hint">At least one contact method is required. Add your email, phone number, or both.</p>
    </div>}
    {step===1&&<div className="form-step">
      <span className="eyebrow">02 / THE PROJECT</span><h2>What are we creating?</h2>
      <div className="form-grid">
        <label>Website type<select required value={form.type} onChange={e=>update("type",e.target.value)}><option value="">Choose a project type</option>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Budget range<select value={form.budget} onChange={e=>update("budget",e.target.value)}><option value="">Select a range</option>{budgets.map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="full-field">Project description<textarea required rows={5} value={form.description} onChange={e=>update("description",e.target.value)} placeholder="What are you hoping to build? Who is it for? What should it help you achieve?"/></label>
      </div>
    </div>}
    {step===2&&<div className="form-step">
      <span className="eyebrow">03 / EXPECTATIONS</span><h2>When would you like to begin?</h2>
      <div className="form-grid">
        <label>Ideal timeline<select value={form.timeline} onChange={e=>update("timeline",e.target.value)}><option value="">No fixed date</option><option>As soon as possible</option><option>Within 1 month</option><option>Within 2–3 months</option><option>Within 3–6 months</option><option>Flexible</option></select></label>
        <label className="full-field">Anything else? <span className="optional">OPTIONAL</span><textarea rows={3} value={form.extra} onChange={e=>update("extra",e.target.value)} placeholder="Existing website, references, integrations or other context"/></label>
      </div>
      <label className="consent-check"><input type="checkbox" checked={form.consent} onChange={e=>update("consent",e.target.checked)}/> I agree that Lumina Forge may use these details to respond to this project enquiry. See the <a href="/privacy">privacy notice</a>.</label>
    </div>}
    <input className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company_website} onChange={e=>update("company_website",e.target.value)} name="company_website"/>
    {msg&&<p className="form-message" role="alert">{msg}</p>}
    <div className="form-controls">
      {step>0&&<button className="button button-ghost" type="button" onClick={()=>{setStep(step-1);setMsg("");}}><ArrowLeft size={16}/> Back</button>}
      {step<2?<button className="button button-primary" type="button" onClick={next}>Continue <ArrowRight size={16}/></button>:<button className="button button-primary" type="submit" disabled={status==="sending"}>{status==="sending"?<LoaderCircle className="spin" size={16}/>:"Submit project enquiry"} <ArrowRight size={16}/></button>}
    </div>
  </form>;
}
