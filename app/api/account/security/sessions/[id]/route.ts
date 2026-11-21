import { forwardSecurity } from "@/lib/account-security-gateway";
export const dynamic = "force-dynamic";
export async function DELETE(request:Request,context:{params:Promise<{id:string}>}){
 const {id}=await context.params;
 if(!/^session-[A-Za-z0-9-]{12,90}$/.test(id)) return Response.json({error:"INVALID_SESSION_ID"},{status:400,headers:{"Cache-Control":"no-store"}});
 return forwardSecurity(request,`/api/package/client/account/security/sessions/${encodeURIComponent(id)}`,{method:"DELETE"});
}
