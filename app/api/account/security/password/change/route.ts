import { forwardSecurity } from "@/lib/account-security-gateway";
export const dynamic = "force-dynamic";
export async function POST(request:Request){
 const payload = await request.json().catch(()=>null) as {currentPassword?:unknown;newPassword?:unknown}|null;
 if(typeof payload?.currentPassword!=="string" || typeof payload?.newPassword!=="string" ||
    payload.currentPassword.length>128 || payload.newPassword.length<8 || payload.newPassword.length>128)
  return Response.json({error:"INVALID_PASSWORD_INPUT"},{status:400,headers:{"Cache-Control":"no-store"}});
 return forwardSecurity(request,"/api/package/client/account/security/password/change",{
  method:"POST",headers:{"content-type":"application/json"},
  body:JSON.stringify({currentPassword:payload.currentPassword,newPassword:payload.newPassword})
 });
}
