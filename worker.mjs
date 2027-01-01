import {fileFor} from './paths.mjs';
// Only canonical page URLs run ahead of the static asset server. Unmatched
// requests also arrive here, after Cloudflare has looked for a real file.
import config from './wrangler.json' with {type:'json'};
const pages = new Set(config.assets.run_worker_first);
const home = 'https://thetradmod.com';
const missing = '# 404 — Page not found\n\nThe requested page does not exist. Browse the [site guide]('+
  home+'/llms.txt) or the [sitemap]('+home+'/sitemap.xml) to find a published page.\n';
const missingHTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>404 — TradMod</title>
<style>
body{margin:0;min-height:100svh;display:grid;place-items:center;background:#17161a;color:#eeeae0}
h1{margin:0;font:400 clamp(5rem,17vw,11rem)/1 system-ui,sans-serif;letter-spacing:-.05em}
a{color:inherit;text-decoration:none}a:hover,a:focus-visible{color:#ff916e}
</style></head><body><main><h1><a href="/" aria-label="404 — Page not found. Return home">404</a></h1></main></body></html>`;

// RFC 9110 §12.5.1. A specific exclusion takes precedence over a wildcard.
// Among equal weights, prefer an explicit Markdown request. Browsers and
// clients sending only */* keep the default HTML representation.
export function negotiate(accept){
  if(!accept?.trim())return 'html';
  const scores={html:{rank:-1,q:0},markdown:{rank:-1,q:0}};
  for(const item of accept.toLowerCase().split(',')){
    const [range,...params]=item.split(';').map(part=>part.trim());
    const rank=range==='*/*'?0:range==='text/*'?1:2;
    if(rank===2 && range!=='text/html' && range!=='text/markdown')continue;
    let q=1,charset=false;
    for(const param of params){
      if(!param)continue;
      const [key,value='']=param.split('=').map(s=>s.trim());
      if(key==='q')q=/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(value)?Number(value):0;
      else if(key==='charset' && /^(?:utf-8|"utf-8")$/.test(value))charset=true;
      else {q=null;break}
    }
    if(q===null)continue;
    const specificity=rank*2+Number(charset);
    for(const type of ['html','markdown']){
      if(rank===2 && range!=='text/'+type)continue;
      const previous=scores[type];
      if(specificity>previous.rank || (specificity===previous.rank && q>previous.q)){
        scores[type]={rank:specificity,q};
      }
    }
  }
  const {html,markdown}=scores;
  if(!html.q && !markdown.q)return null;
  return markdown.q>html.q || (markdown.q===html.q && markdown.rank>=4)?'markdown':'html';
}

function errorResponse(request,status,format){
  const type=format==='markdown'?'markdown':status===404?'html':'plain';
  const body=status===406?'This page is available as text/html or text/markdown.\n':
    type==='markdown'?missing:missingHTML;
  return new Response(request.method==='HEAD'?null:body,{
    status,headers:{'Content-Type':'text/'+type+'; charset=utf-8',Vary:'Accept',
      'Cache-Control':'no-store','X-Robots-Tag':'noindex'}
  });
}

export default {
  async fetch(request,env){
    if(!['GET','HEAD'].includes(request.method))return env.ASSETS.fetch(request);
    const url=new URL(request.url);
    const format=negotiate(request.headers.get('Accept'));
    if(!pages.has(url.pathname)){
      const asset=await env.ASSETS.fetch(request);
      return asset.status===404?errorResponse(request,404,format):asset;
    }
    if(!format)return errorResponse(request,406);
    if(format==='markdown')url.pathname=fileFor(url.pathname,'md');
    const asset=await env.ASSETS.fetch(format==='markdown'?new Request(url,request):request);
    if(asset.status===404)return errorResponse(request,404,format);
    // Stream the existing file and keep Cloudflare's validators and cache policy.
    const headers=new Headers(asset.headers);
    if(!headers.get('Vary')?.split(',').some(s=>s.trim().toLowerCase()==='accept')){
      headers.append('Vary','Accept');
    }
    if(format==='markdown'){
      // The separate .md file has noindex. The negotiated canonical URL must not.
      headers.delete('X-Robots-Tag');
      headers.set('Content-Location',url.pathname);
    }
    if(asset.status===200 || asset.status===206)headers.set('Content-Type','text/'+format+'; charset=utf-8');
    return new Response(asset.body,{status:asset.status,statusText:asset.statusText,headers});
  }
};
