import kgs from './api/kgs.js';
import leaderboard from './api/leaderboard.js';
import earnings from './api/earnings.js';
const routes=new Map([['/api/kgs',kgs],['/api/leaderboard',leaderboard],['/api/earnings',earnings]]);
const json=(status,error)=>Response.json({error},{status,headers:{'Cache-Control':'private, no-store'}});
async function boundedBody(request){
 if(!request.body)return '';
 const reader=request.body.getReader();const chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw Error('BODY_LIMIT');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.byteLength;}return new TextDecoder().decode(bytes);
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(!url.pathname.startsWith('/api/')&&url.pathname!=='/api')return env.ASSETS.fetch(request);
 const handler=routes.get(url.pathname);if(!handler)return json(404,'NOT_FOUND');
 const headers=Object.fromEntries(request.headers);
 // Do not trust caller-provided forwarded host/protocol.
 headers.host=url.host;headers['x-forwarded-host']=url.host;headers['x-forwarded-proto']=url.protocol.slice(0,-1);
 let body;try{body=await boundedBody(request);}catch{return json(413,'BODY_LIMIT');}
 const responseHeaders=new Headers();let result;
 const res={statusCode:200,setHeader(name,value){responseHeaders.delete(name);for(const part of Array.isArray(value)?value:[value])responseHeaders.append(name,String(part));},getHeader(name){return name.toLowerCase()==='set-cookie'?responseHeaders.getSetCookie():responseHeaders.get(name);},end(value){result=new Response(value,{status:this.statusCode,headers:responseHeaders});}};
 try{await handler({method:request.method,url:url.pathname+url.search,headers,body},res);return result||json(503,'SERVICE_UNAVAILABLE');}catch{return json(503,'SERVICE_UNAVAILABLE');}
}};
