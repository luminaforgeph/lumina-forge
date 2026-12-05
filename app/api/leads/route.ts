import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
import {BUSINESS_EMAIL} from "@/lib/contact";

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

async function sendEmail(d:z.infer<typeof schema>){
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.RESEND_FROM_EMAIL;
  if(!apiKey||!from)return {ok:false,detail:"Resend is not configured. Add RESEND_API_KEY and RESEND_FROM_EMAIL in the deployment environment."};
  const contact=[d.email&&"Email: "+d.email,d.phone&&"Phone: "+d.phone].filter(Boolean).join("\n");
  const text=[
    "New Lumina Forge website enquiry","","Name: "+d.name,contact,
    "Enquiry type: "+d.type,"Business: "+(d.business||"Not provided"),
    "Budget: "+(d.budget||"Not provided"),"Timeline: "+(d.timeline||"Not provided"),
    "","Message:",d.description,d.extra?"\nAdditional context:\n"+d.extra:""
  ].filter(Boolean).join("\n");
  try{
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({from,to:[BUSINESS_EMAIL],...(d.email?{reply_to:d.email}:{}),subject:"New Lumina Forge enquiry — "+d.name,text})
    });
    const result=await response.json().catch(()=>({}));
    if(!response.ok)return {ok:false,detail:typeof result.message==="string"?result.message:"Resend rejected the email (HTTP "+response.status+")."};
    return {ok:true,id:result.id as string|undefined};
  }catch{return {ok:false,detail:"Could not connect to Resend. Please retry."};}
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
    if(error||!data)return NextResponse.json({error:"The enquiry could not be saved. No email notification was sent."},{status:502});
    const email=await sendEmail(d);
    if(!email.ok)return NextResponse.json({
      error:"Your enquiry was saved, but the email notification was not sent: "+email.detail,
      stored:true,id:data.id,delivery:{email:{ok:false}}
    },{status:502});
    return NextResponse.json({ok:true,id:data.id,delivery:{email:{ok:true}}});
  }catch{return NextResponse.json({error:"Unable to process the enquiry right now. Please try again or contact the studio directly."},{status:500});}
}
