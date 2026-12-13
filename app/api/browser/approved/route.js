import {getCurrentUser} from "../../../../lib/auth";
import {resolve4} from "node:dns/promises";
import https from "node:https";
import {isIP} from "node:net";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const reply=(value,status=200)=>Response.json(value,{status,headers});

function approved(){
 const entries=["https://example.com/"];
 // Only deployment administrators can approve exact public, read-only pages.
 for(const raw of (process.env.VEHEMENCE_APPROVED_PAGES||"").split(",")){
  try{const u=new URL(raw.trim());if(u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&!isIP(u.hostname)&&u.hostname.includes("."))entries.push(u.href)}catch{}
 }
 return [...new Set(entries)].slice(0,25);
}
function publicIPv4(ip){
 if(isIP(ip)!==4)return false;
 const [a,b,c]=ip.split(".").map(Number);
 return !(a===0||a===10||a===127||a>=224||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&(b===168||b===0||b===88))||(a===198&&(b===18||b===19||(b===51&&c===100)))||(a===203&&b===0&&c===113));
}
async function readPage(url){
 const u=new URL(url),ips=await resolve4(u.hostname);
 if(!ips.length||!ips.every(publicIPv4))throw Error("Destination unavailable");
 const address=ips[0];
 return new Promise((resolve,reject)=>{
  const req=https.request({hostname:u.hostname,servername:u.hostname,port:443,path:u.pathname,method:"GET",agent:false,family:4,lookup:(_hostname,options,callback)=>{if(options.all)callback(null,[{address,family:4}]);else callback(null,address,4)},headers:{Accept:"text/html, text/plain","Accept-Encoding":"identity","User-Agent":"VehemenceApprovedReader/1.0"}},res=>{
   const type=String(res.headers["content-type"]||"").split(";")[0].trim().toLowerCase();
   if(res.statusCode!==200||!["text/html","text/plain"].includes(type)||!["","identity"].includes(String(res.headers["content-encoding"]||""))){res.destroy();reject(Error("Page unavailable or unsupported"));return}
   let size=0;const chunks=[];
   res.on("data",chunk=>{size+=chunk.length;if(size>256*1024){req.destroy(Error("Response too large"));return}chunks.push(chunk)});
   res.on("error",reject);
   res.on("end",()=>resolve({type,body:Buffer.concat(chunks).toString("utf8")}));
  });
  const timer=setTimeout(()=>req.destroy(Error("Request timed out")),7000);
  req.on("close",()=>clearTimeout(timer));req.on("error",reject);req.end();
 });
}
function textOnly(body,type){
 if(type==="text/plain")return body.slice(0,50000);
 return body.replace(/<!--[\s\S]*?-->/g,"").replace(/<(script|style|head|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,"").replace(/<\/?(?:p|div|h[1-6]|li|br|section|article|tr)\b[^>]*>/gi,"\n").replace(/<[^>]*>/g,"").replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g,x=>({"&nbsp;":" ","&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"}[x])).replace(/[ \t]+/g," ").replace(/\n\s*\n\s*\n/g,"\n\n").trim().slice(0,50000);
}
export async function GET(request){
 const user=await getCurrentUser();
 if(!user)return reply({error:"Sign in to use the approved page reader."},401);
 const pages=approved(),url=new URL(request.url).searchParams.get("page");
 if(url===null)return reply({pages});
 if(!pages.includes(url))return reply({error:"This exact page is not approved."},403);
 try{const result=await readPage(url);return reply({url,text:textOnly(result.body,result.type)})}
 catch{return reply({error:"The approved page could not be loaded. Redirects, downloads and unsupported responses are not followed."},502)}
}
