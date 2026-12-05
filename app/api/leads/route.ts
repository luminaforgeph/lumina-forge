import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
import {BUSINESS_EMAIL,WHATSAPP_NUMBER} from "@/lib/contact";

const optionalEmail=z.preprocess(value=>typeof value==="string"&&!value.trim()?undefined:value,z.email().max(254).optional());
const optionalPhone=z.preprocess(value=>typeof value==="string"&&!value.trim()?undefined:value,z.string().trim().min(7).max(40).optional());
const schema=z.object({
  name:z.string().trim().min(2).max(120),
  email:optionalEmail,
  phone:optionalPhone,
  business:z.string().max(160).optional().default(""),
  type:z.string().min(2).max(100),
  budget:z.string().max(80).optional().default(""),
  timeline:z.string().max(80).optional().default(""),
  description:z.string().trim().min(10).max(5000),
  extra:z.string().max(5000).optional().default(""),
  source:z.enum(["quote","contact"]).default("quote"),
  consent:z.literal(true),
  company_website:z.string().optional()
}).superRefine((data,ctx)=>{
  if(!data.email&&!data.phone)ctx.addIssue({code:"custom",path:["email"],message:"Provide either an email address or a phone number."});
});

type Delivery={ok:boolean;detail?:string};

async function sendEmail(d:z.infer<typeof schema>){
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.RESEND_FROM_EMAIL;
  if(!apiKey||!from)return {ok:false,detail:"Email notification is not configured."} satisfies Delivery;
  const contact=[d.email&&"Email: "+d.email,d.phone&&"Phone: "+d.phone].filter(Boolean).join("\\n");
  const text=[
    "New Lumina Forge website enquiry",
    "",
    "Name: "+d.name,
    contact,
    "Enquiry type: "+d.type,
    "Business: "+(d.business||"Not provided"),
    "Budget: "+(d.budget||"Not provided"),
    "Timeline: "+(d.timeline||"Not provided"),
    "",
    "Message:",
    d.description,
    d.extra?"\\nAdditional context:\\n"+d.extra:""
  ].filter(Boolean).join("\\n");
  try{
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",
      headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({from,to:[BUSINESS_EMAIL],reply_to:d.email,subject:"New Lumina Forge enquiry — "+d.name,text})
    });
    if(!response.ok)return {ok:false,detail:"Email provider rejected the notification (HTTP "+response.status+")."} satisfies Delivery;
    return {ok:true} satisfies Delivery;
  }catch{return {ok:false,detail:"Email provider could not be reached."} satisfies Delivery;}
}

async function sendWhatsApp(d:z.infer<typeof schema>){
  const token=process.env.WHATSAPP_CLOUD_ACCESS_TOKEN;
  const senderId=process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID;
  const version=process.env.WHATSAPP_GRAPH_API_VERSION;
  const template=process.env.WHATSAPP_TEMPLATE_NAME;
  const language=process.env.WHATSAPP_TEMPLATE_LANGUAGE||"en";
  if(!token||!senderId||!version||!template)return {ok:false,detail:"WhatsApp Business Cloud API or approved notification template is not configured."} satisfies Delivery;
  const recipient=(process.env.WHATSAPP_NOTIFICATION_TO||WHATSAPP_NUMBER).replace(/\\D/g,"");
  const contact=[d.email&&"Email: "+d.email,d.phone&&"Phone: "+d.phone].filter(Boolean).join(" / ")||"No contact supplied";
  const parameters=[d.name,contact,d.type,d.description.slice(0,900)].map(text=>({type:"text",text}));
  try{
    const response=await fetch("https://graph.facebook.com/"+version+"/"+senderId+"/messages",{
      method:"POST",
      headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},
      body:JSON.stringify({messaging_product:"whatsapp",to:recipient,type:"template",template:{name:template,language:{code:language},components:[{type:"body",parameters}]}})
    });
    if(!response.ok)return {ok:false,detail:"WhatsApp provider rejected the notification (HTTP "+response.status+")."} satisfies Delivery;
    return {ok:true} satisfies Delivery;
  }catch{return {ok:false,detail:"WhatsApp provider could not be reached."} satisfies Delivery;}
}

export async function POST(request:Request){
  try{
    const body=await request.json();
    if(body?.company_website)return NextResponse.json({ok:true});
    const parsed=schema.safeParse(body);
    if(!parsed.success)return NextResponse.json({error:"Please check the form fields. Provide either an email address or a phone number."},{status:400});
    const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!supabaseUrl||!serviceKey)return NextResponse.json({error:"The secure enquiry database is not configured. Your enquiry was not submitted."},{status:503});
    const d=parsed.data;
    const db=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false}});
    const {data,error}=await db.from("leads").insert({
      full_name:d.name,email:d.email??null,phone:d.phone??null,business_name:d.business||null,
      project_type:d.type,budget_range:d.budget||null,timeline:d.timeline||null,
      description:d.description,additional_context:d.extra||null,source:d.source
    }).select("id").single();
    if(error||!data)return NextResponse.json({error:"The enquiry could not be saved. No delivery confirmation was issued."},{status:502});
    const [email,whatsapp]=await Promise.all([sendEmail(d),sendWhatsApp(d)]);
    if(!email.ok||!whatsapp.ok){
      return NextResponse.json({
        error:"Your enquiry was saved, but one or more notifications could not be delivered. Please contact the studio directly while we resolve the delivery setup.",
        stored:true,id:data.id,delivery:{email,whatsapp}
      },{status:502});
    }
    return NextResponse.json({ok:true,id:data.id,delivery:{email:{ok:true},whatsapp:{ok:true}}});
  }catch{return NextResponse.json({error:"Unable to process the enquiry right now. Please try again or contact the studio directly."},{status:500});}
}
