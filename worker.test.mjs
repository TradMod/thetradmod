import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker,{negotiate} from './worker.mjs';
import {fileFor} from './paths.mjs';

const preferences=[
  [null,'html'],['','html'],['*/*','html'],['text/*','html'],
  ['text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','html'],
  ['text/markdown','markdown'],['TEXT/MARKDOWN; charset="UTF-8"','markdown'],
  ['text/html,text/markdown','markdown'],['*/*, text/markdown','markdown'],
  ['text/html;q=0.4,text/markdown;q=0.9','markdown'],
  ['text/markdown;q=0.4,text/html;q=0.9','html'],
  ['text/markdown;q=0, */*','html'],['text/markdown;q=0.5, */*','html'],
  ['text/html;q=0,text/*','markdown'],['text/*;q=0,*/*',null],
  ['text/markdown; charset=utf-8; q=0,text/markdown;q=1, text/html;q=0.2','html'],
  ['text/markdown; charset=iso-8859-1',null],['application/json',null],
  ['text/html;q=0,text/markdown;q=0',null],['text/markdown;q=2',null]
];
for(const [header,expected] of preferences)assert.equal(negotiate(header),expected,header);

const pages=JSON.parse(readFileSync('dist/content.json'));
const assets=new Map();
for(const {url,markdown} of pages){
  const path=new URL(url).pathname;
  assets.set(path,readFileSync('dist'+fileFor(path,'html'),'utf8'));
  assets.set(new URL(markdown).pathname,readFileSync('dist'+fileFor(path,'md'),'utf8'));
}
assets.set('/robots.txt',readFileSync('dist/robots.txt','utf8'));
const requests=[];
const env={ASSETS:{async fetch(request){
  requests.push(request);
  if(request.method==='POST')return new Response(null,{status:405});
  const path=new URL(request.url).pathname;
  if(!assets.has(path))return new Response(null,{status:404});
  const headers=new Headers({Vary:'Accept-Encoding',ETag:'"sample"','Cache-Control':'max-age=0'});
  if(path.endsWith('.md'))headers.set('X-Robots-Tag','noindex');
  if(request.headers.get('If-None-Match')==='"sample"')return new Response(null,{headers,status:304});
  return new Response(request.method==='HEAD'?null:assets.get(path),{headers});
}}};
const get=(path,accept,method='GET',extra={})=>worker.fetch(new Request(new URL(path,'https://thetradmod.com'),
  {method,headers:{Accept:accept,...extra}}),env);
for(const {url,markdown} of pages){
  for(const type of ['text/html','text/markdown']){
    const path=new URL(type==='text/html'?url:markdown).pathname;
    for(const method of ['GET','HEAD']){
      const start=requests.length;
      const response=await get(url+'?ref=test',type,method);
      assert.equal(requests.length-start,1);
      assert.equal(new URL(requests.at(-1).url).search,'?ref=test');
      assert.equal(response.status,200);
      assert.equal(response.headers.get('Content-Type'),type+'; charset=utf-8');
      assert.equal(response.headers.get('Vary'),'Accept-Encoding, Accept');
      assert.equal(response.headers.get('Cache-Control'),'max-age=0');
      assert.equal(response.headers.get('X-Robots-Tag'),null);
      assert.equal(response.headers.get('Content-Location'),type==='text/markdown'?path:null);
      assert.equal(await response.text(),method==='HEAD'?'':assets.get(path));
    }
    const conditional=await get(url,type,'GET',{'If-None-Match':'"sample"'});
    assert.equal(conditional.status,304);
    assert.equal(conditional.headers.get('Vary'),'Accept-Encoding, Accept');
  }
}
for(const path of ['/missing','/writing/absent/','/missing.svg','/about','/privacy','/contact']){
  for(const type of ['text/html','text/markdown']){
    const result=await get(path,type);
    assert.equal(result.status,404);
    assert.equal(result.headers.get('Content-Type'),type+'; charset=utf-8');
    assert.equal(result.headers.get('Vary'),'Accept');
    assert.equal(result.headers.get('Cache-Control'),'no-store');
    const body=await result.text();
    assert.ok(body.length>20);
    if(type==='text/markdown')assert.match(body,/\[.*?\]\(https:\/\/thetradmod\.com\/llms\.txt\)/);
    else {
      assert.match(body,/<h1><a href="\/"[^>]+>404<\/a><\/h1>/);
      assert.equal(body.split('<body>')[1].replace(/<[^>]+>/g,'').trim(),'404');
    }
    assert.equal(await (await get(path,type,'HEAD')).text(),'');
  }
}
assert.equal((await get('/','application/json')).status,406);
assert.equal((await get('/','text/markdown','POST')).status,405);
assert.equal(await (await get('/robots.txt','text/markdown')).text(),assets.get('/robots.txt'));
assert.equal((await get('/index.md','*/*')).headers.get('X-Robots-Tag'),'noindex');
console.log('Worker negotiation, page variants, validators and errors passed.');
