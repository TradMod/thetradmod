// Run after node generate.mjs. No network or browser needed.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {brotliCompressSync,constants} from 'node:zlib';
import {runInNewContext} from 'node:vm';
import {writing,socials} from './profile.mjs';
import {fileFor} from './paths.mjs';
import './worker.test.mjs';

const read=path=>readFileSync('dist'+path,'utf8');
const pages=JSON.parse(read('/content.json'));
const sitemap=read('/sitemap.xml');
const index=read('/llms.txt');
const feed=read('/feed.xml');
const headers=read('/_headers');
assert.equal(pages.length,5+writing.length);
const email='abdee@thetradmod.com';
assert.equal(socials[0][2],'mailto:'+email);
for(const name of ['about','contact','privacy']){
  for(const ext of ['html','md'])assert.ok(!existsSync('dist/'+name+'.'+ext));
}
const config=JSON.parse(readFileSync('wrangler.json','utf8'));
assert.equal(config.assets.binding,'ASSETS');
assert.deepEqual(config.assets.run_worker_first,pages.map(p=>new URL(p.url).pathname));
assert.ok(config.assets.run_worker_first.length<=100);
assert.match(index,/^# TradMod — Abdul Rehman\n\n> /);
assert.match(index,/^## When to use this site$/m);
for(const expected of ['Accept: text/markdown','search_tradmod','PodShip','Immunefi','AcrossV3 Security Integration Guide','/content.json']){
  assert.ok(index.includes(expected),expected);
}
const full=read('/llms-full.txt');
assert.equal(full.trim(),pages.map(p=>p.content).join('\n\n---\n\n'));
const retired=/\/(?:about|contact|privacy)(?:\b|\.)/;
for(const data of [sitemap,index,full,headers,JSON.stringify(config),read('/content.json')]){
  assert.doesNotMatch(data,retired);
  assert.doesNotMatch(data,/@gmail\.com/i);
}
assert.ok(Buffer.byteLength(sitemap)<50*1024*1024);
assert.equal((sitemap.match(/<url>/g)||[]).length,pages.length);
assert.match(sitemap,/<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
assert.equal(new Set(pages.map(p=>p.url)).size,pages.length);
assert.equal(new Set(pages.map(p=>p.title)).size,pages.length);
assert.equal(new Set(pages.map(p=>p.description)).size,pages.length);
assert.ok(read('/robots.txt').includes('Sitemap: https://thetradmod.com/sitemap.xml'));
assert.equal(JSON.parse(read('/.well-known/api-catalog')).linkset[0].anchor,'https://thetradmod.com/content.json');
assert.ok(JSON.parse(read('/openapi.json')).paths['/content.json'].get);
for(const {url,markdown,content} of pages){
  const path=new URL(url).pathname;
  const html=read(fileFor(path,'html'));
  assert.match(html,/<html lang="en">/);
  const mast=html.match(/<header class="mast">([\s\S]*?)<\/header>/)[1];
  const footer=html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)[1];
  assert.doesNotMatch(mast,/Connect|contact/);
  assert.doesNotMatch(html,retired);
  assert.doesNotMatch(html,/@gmail\.com/i);
  assert.ok(html.includes('"email":"'+email+'"'));
  assert.match(footer,/<span id="connect-label">Connect with me<\/span><a /);
  assert.deepEqual([...footer.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),socials.map(s=>s[2]));
  const portfolio=path==='/portfolio/';
  for(const selector of ['class="contact"','id="detail-contact"','contact.showModal()']){
    assert.equal(html.split(selector).length-1,Number(portfolio),selector+' '+path);
  }
  if(portfolio){
    assert.match(html,/<div class="portfolio-title">\s*<h1>Portfolio<\/h1>\s*<button class="contact" type="button" aria-controls="detail-contact"/);
    const panel=html.match(/<dialog id="detail-contact"([\s\S]*?)<\/dialog>/)[1];
    for(const [,handle,href] of socials)assert.ok(panel.includes(handle) && panel.includes('href="'+href+'"'));
  }
  const navigation=mast.match(/<nav class="sections"[^>]*>(.*?)<\/nav>/s)[1];
  assert.deepEqual([...navigation.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/','/writing/','/research/','/projects/','/portfolio/']);
  const selected = [...navigation.matchAll(/<a href="([^"]+)" aria-current="page"/g)];
  assert.deepEqual(selected.map(m=>m[1]),[path.startsWith('/writing/')?'/writing/':path],path);
  assert.match(html,/<nav id="contacts"[^>]*>.*?href="https:\/\/x\.com\/[^"]+"[^>]*>X<\/a>/);
  assert.ok(html.includes('rel="describedby" type="text/plain" href="/llms.txt"'));
  assert.ok(html.includes('property="og:url" content="'+url+'"'));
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
  const data=[...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  for(const part of data)assert.equal(part['@context'],'https://schema.org');
  const page=data.flatMap(part=>part['@graph']||[]).find(p=>p.url===url && p['@type']!=='WebSite');
  const ogType=page['@type']==='BlogPosting'?'article':'website';
  assert.ok(html.includes('property="og:type" content="'+ogType+'"'));
  const date=page.dateModified;
  assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(date).toISOString().slice(0,10),date);
  assert.ok(sitemap.includes('<loc>'+url+'</loc><lastmod>'+date+'</lastmod>'));
  if(path==='/'){
    const person=data.find(part=>part['@type']==='Person');
    assert.equal(person.name,'Abdul Rehman');
    assert.equal(person.alternateName,'TradMod');
    assert.equal(person.url,url);
    assert.equal(page.mainEntity['@id'],person['@id']);
    assert.ok(person.description && person.sameAs.length>=2 && person.jobTitle);
    assert.ok(!person.address && !data.some(p=>p['@type']==='Organization'));
    const main=html.split('<main')[1].split('</main>')[0].replace(/<[^>]*>/g,'').replaceAll('&nbsp;',' ').toLowerCase();
    for(const term of person.knowsAbout)assert.ok(main.includes(term.toLowerCase()),term);
    assert.match(html,/<title>[^<]*TradMod[^<]*Vulnerability Research<\/title>/);
    assert.match(html,/<h2>.*vulnerability research.*<\/h2>/);
    assert.match(html,/<meta name="keywords" content="Vulnerability research,/);
    assert.ok(html.includes('id="aoa"') && content.includes('## Connect with me') && content.includes('mailto:'+email));
  }
  if(path==='/portfolio/'){
    const intro=html.match(/<div class="portfolio-intro">([\s\S]*?)<\/div>/)[1];
    const paragraphs=[...intro.matchAll(/<p>(.*?)<\/p>/g)].map(m=>m[1].replace(/<[^>]+>/g,''));
    assert.ok(paragraphs.length>=3 && paragraphs.every(p=>p.split(/\s+/).length<=32),
      'Keep each Portfolio paragraph short enough for a phone');
    for(const detail of ['100+ vulnerabilities','over $100M','1,550+ reports','155+ mediations']){
      assert.ok(intro.includes('<strong>'+detail+'</strong>') && content.includes(detail),detail);
    }
    assert.match(intro,/<a href="\/projects\/#podship">PodShip<\/a>/);
  }
  if(path==='/research/'){
    assert.match(html,/<small><strong>B612 Security<\/strong><br>Checklist author<\/small>/);
    assert.ok(html.includes('>AcrossV3 Security Integration Guide</a>'));
    assert.ok(content.includes('AcrossV3 Security Integration Guide') && content.includes('B612 Security'));
  }
  if(path==='/projects/'){
    const project=html.match(/<article id="podship"[\s\S]*?<\/article>/)[0];
    assert.equal(project.split('2× hackathon Winner:').length,2);
    assert.match(project,/<div class="references">\s*<span class="award">2× hackathon Winner:<\/span>\s*<span class="events"><a href="https:\/\/devpost.com\/software\/podship"[^>]*>Chainlink Fall 2022<\/a> <a href="https:\/\/ethglobal.com\/showcase\/podship-w87wm"[^>]*>ETHGlobal 2023<\/a>/);
    assert.match(content,/episode ownership[\s\S]+2× hackathon Winner:\s+\[Chainlink Fall 2022\]/);
  }
  assert.ok(page?.description,path);
  if(page['@type']==='BlogPosting'){
    assert.ok(feed.includes('<guid>'+url+'</guid>'));
    assert.ok(html.includes('datetime="'+page.datePublished+'"'));
  }
  for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
    const dest=new URL(href,url);
    const file=pages.some(p=>p.url===dest.origin+dest.pathname)?fileFor(dest.pathname,'html'):dest.pathname;
    assert.ok(existsSync('dist'+file),href);
    if(dest.hash)assert.ok(read(file).includes('id="'+dest.hash.slice(1)+'"'),href);
  }
  const card=html.match(/property="og:image" content="(.*?)"/)[1];
  assert.equal(new URL(card).origin,'https://thetradmod.com');
  assert.ok(existsSync('dist'+new URL(card).pathname),card);
}
const home=read('/index.html');
const shared=read('/site.css');
assert.match(shared,/\.brand\{position:absolute;left:var\(--gutter\)/);
assert.match(shared,/\.mast \.bar\{[^}]*margin-inline:max\(var\(--start\)/);
assert.match(shared,/@media\(max-width:730px\)[\s\S]*?\.brand\{position:static/);
assert.match(read('/connect.css'),/\.portfolio-title\{display:flex;align-items:center;justify-content:space-between/);
assert.match(shared,/#contacts a\{[^}]*min-height:44px/);
assert.match(shared,/#contacts a\[href\^="https:\/\/x\.com\/"\]\{[^}]*min-width:44px/);
assert.match(shared,/\.sections a\[aria-current\]::after\{[^}]*background:var\(--red\)/);
assert.match(shared,/@media\(prefers-reduced-motion:reduce\)/);
assert.doesNotMatch(home,/<script src=|rel="stylesheet"|<img\b/);
const font=home.match(/rel="preload" as="font"[^>]*href="([^"]+)"/)[1];
const bytes=brotliCompressSync(home,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}).length+
  readFileSync('dist'+font).length;
assert.ok(bytes<33*1024,'Review homepage weight: '+bytes+' bytes');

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
assert.ok((await tool.execute({query:'PodShip'})).results.some(r=>r.url.endsWith('/projects/')));
assert.ok((await tool.execute({query:'B612 Security'})).results.some(r=>r.url.endsWith('/research/')));
assert.ok((await tool.execute({query:email})).results.some(r=>r.url==='https://thetradmod.com/'));
assert.equal((await tool.execute({query:'unmatched-term-91250'})).results.length,0);
tool=undefined;
const {modelContext,...legacyDocument}=document;
runInNewContext(read('/site.js'),{...testBrowser,document:legacyDocument,navigator:{modelContext}});
await Promise.resolve();
assert.equal((await tool.execute({})).results.length,pages.length);
runInNewContext(read('/site.js'),{...testBrowser,document:legacyDocument,navigator:{}});
console.log(pages.length+' pages verified, '+bytes+' bytes for compressed home HTML plus font.');
