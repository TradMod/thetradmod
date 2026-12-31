// Run after node generate.mjs. No network or browser needed.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {brotliCompressSync,constants} from 'node:zlib';
import {runInNewContext} from 'node:vm';
import {writing} from './profile.mjs';

const read=path=>readFileSync('dist'+path,'utf8');
const pages=JSON.parse(read('/content.json'));
const sitemap=read('/sitemap.xml');
const index=read('/llms.txt');
const feed=read('/feed.xml');
const headers=read('/_headers');
assert.equal(pages.length,5+writing.length);
assert.equal(new Set(pages.map(p=>p.url)).size,pages.length);
assert.equal(new Set(pages.map(p=>p.title)).size,pages.length);
assert.equal(new Set(pages.map(p=>p.description)).size,pages.length);
assert.ok(read('/robots.txt').includes('Sitemap: https://thetradmod.com/sitemap.xml'));
assert.equal(JSON.parse(read('/.well-known/api-catalog')).linkset[0].anchor,'https://thetradmod.com/content.json');
assert.ok(JSON.parse(read('/openapi.json')).paths['/content.json'].get);
for(const {url,markdown,content} of pages){
  const path=new URL(url).pathname;
  const html=read(path+'index.html');
  assert.equal(new URL(url).origin,'https://thetradmod.com');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1,path);
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  assert.ok(html.includes('type="text/markdown" href="'+markdown+'"'));
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  assert.ok(index.includes('('+markdown+')'));
  assert.ok(headers.includes('Link: <'+markdown+'>; rel="alternate"'));
  assert.equal(read(new URL(markdown).pathname).trim(),content.trim());
  assert.ok(content.startsWith('# ') && content.includes('[Source]('+url+')'));
  const data=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  const page=data['@graph'].find(p=>p.url===url && p['@type']!=='WebSite');
  assert.ok(page?.description,path);
  if(page['@type']==='BlogPosting'){
    assert.ok(feed.includes('<guid>'+url+'</guid>'));
    assert.ok(html.includes('datetime="'+page.datePublished+'"'));
  }
  for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
    const dest=new URL(href,url);
    const file=dest.pathname+(dest.pathname.endsWith('/')?'index.html':'');
    assert.ok(existsSync('dist'+file),href);
    if(dest.hash)assert.ok(read(file).includes('id="'+dest.hash.slice(1)+'"'),href);
  }
  const card=html.match(/property="og:image" content="(.*?)"/)[1];
  assert.ok(existsSync('dist'+new URL(card).pathname),card);
}
const home=read('/index.html');
assert.doesNotMatch(home,/<script src=|rel="stylesheet"|<img\b/);
const font=home.match(/rel="preload" as="font"[^>]*href="([^"]+)"/)[1];
const bytes=brotliCompressSync(home,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}).length+
  readFileSync('dist'+font).length;
assert.ok(bytes<40*1024,'Review homepage weight: '+bytes+' bytes');

// Exercise the registered tool with the same data served to agent clients.
let tool,requests=0;
const document={
  querySelector:s=>s==='#query'?null:{addEventListener(){}},querySelectorAll:()=>[],
  modelContext:{registerTool(t){tool=t}}
};
const testBrowser={document,matchMedia:()=>({}),fetch:async path=>{
  requests++;
  assert.equal(path,'/content.json');
  return {ok:true,json:async()=>pages};
}};
runInNewContext(read('/site.js'),testBrowser);
await Promise.resolve();
assert.equal(requests,0);
assert.equal(tool.annotations.readOnlyHint,true);
assert.equal((await tool.execute({})).results.length,pages.length);
for(const {url,title} of pages){
  const {results}=await tool.execute({query:title});
  assert.ok(results.some(r=>r.url===url),url);
}
assert.equal((await tool.execute({query:'unmatched-term-91250'})).results.length,0);
tool=undefined;
const {modelContext,...legacyDocument}=document;
runInNewContext(read('/site.js'),{...testBrowser,document:legacyDocument,navigator:{modelContext}});
await Promise.resolve();
assert.equal((await tool.execute({})).results.length,pages.length);
runInNewContext(read('/site.js'),{...testBrowser,document:legacyDocument,navigator:{}});
console.log(pages.length+' pages verified, '+bytes+' bytes for compressed home HTML plus font.');
