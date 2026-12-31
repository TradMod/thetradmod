// All search and agent resources are built from the public pages, never fetched by visitors.
import {mkdirSync, writeFileSync} from 'node:fs';
import {socials, projects, roles, writing, publications} from './profile.mjs';

export const origin = 'https://thetradmod.com';
export const absolute = path => new URL(path, origin).href;
export const article = post => '/writing/' + post.slug + '/';
export const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
export const isoDate = post => new Date(post.date + ' 00:00:00 UTC').toISOString().slice(0,10);
const author = 'Abdul Rehman';
const brand = 'TradMod';
const person = {
  '@type':'Person', '@id':absolute('/#person'), name:author, alternateName:brand,
  url:absolute('/'), jobTitle:'Security Researcher',
  worksFor:{'@type':'Organization',name:roles[0].org,url:roles[0].site},
  sameAs:socials.map(([, ,url])=>url).filter(url=>url.startsWith('https://'))
};
const site = {'@type':'WebSite','@id':absolute('/#website'),url:absolute('/'),name:brand,
  alternateName:author, inLanguage:'en', author:{'@id':person['@id']}};

const sections = {
  Home: ['Abdul Rehman (TradMod) — Security Researcher',
    'Abdul Rehman, also known as TradMod, is a security researcher at GregoAI. Explore his writing, research, projects and security audit experience.'],
  Writing: ['Writing by Abdul Rehman — TradMod',
    'Read Abdul Rehman’s articles and personal stories about security research, Web3 scams and the lessons he learns along the way.'],
  Research: ['Security Research & Contributions — TradMod',
    'Security research and technical contributions by Abdul Rehman, including the Across V3 checklist for reviewing cross-chain protocols.'],
  Projects: ['Software & Blockchain Projects — TradMod',
    'Explore PodShip, WiseHat, WAGMI Pakistan and Simon Game, with source code and links to Abdul Rehman’s hackathon projects.'],
  Portfolio: ['Abdul Rehman’s Security Portfolio — TradMod',
    'Abdul Rehman’s work at GregoAI and Immunefi, independent audits, smart contract security reviews, bug reports and hackathon awards.']
};
const listings = {
  Writing:writing.map(post=>[post.title,absolute(article(post))]),
  Research:publications.map(p=>[p.title,p.url]),
  Projects:[['PodShip',absolute('/projects/#podship')],...projects.map(([name,,url])=>[name,url])]
};
const pages = [];

function schema({url,title,description,section,post,image}){
  const base={name:title,url,description,inLanguage:'en',isPartOf:{'@id':site['@id']}};
  let page;
  if(post){
    page={...base,'@type':'BlogPosting',headline:post.title,articleSection:post.topic,
      datePublished:isoDate(post),author:person,mainEntityOfPage:url};
    if(post.image) page.image=image;
  }else if(listings[section]){
    page={...base,'@type':'CollectionPage',author:person,
      mainEntity:{'@type':'ItemList',itemListElement:listings[section].map(([name,url],i)=>
        ({'@type':'ListItem',position:i+1,name,url}))}};
  }else{
    page={...base,'@type':'ProfilePage',mainEntity:person};
  }
  return {'@context':'https://schema.org','@graph':[site,page]};
}

export function metadata(route,section,post,content){
  const [title,description]=post ? [post.title+' — '+brand,post.description||post.excerpt] : sections[section];
  const url=absolute(route), markdown=absolute(route+'index.md');
  const image=absolute(post?.image||'/tradmod.png');
  const name=post?.title||section;
  const data=schema({url,title,description,section,post,image});
  const tags={
    'og:type':post?'article':'website','og:site_name':brand,'og:title':title,
    'og:url':url,'og:description':description,'og:image':image,'og:image:width':'1200','og:image:height':'630',
    'og:image:alt':post?.imageAlt||'Abdul Rehman (TradMod), security researcher'
  };
  if(post)tags['article:published_time']=isoDate(post);
  pages.push({name,title,description,url,markdown,content,route,post});
  return [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(description)+'">',
    '<meta name="author" content="'+author+'">',
    '<link rel="canonical" href="'+url+'">',
    '<link rel="alternate" type="text/markdown" href="'+markdown+'">',
    '<link rel="alternate" type="application/rss+xml" title="TradMod Writing" href="/feed.xml">',
    '<link rel="sitemap" type="application/xml" href="/sitemap.xml">',
    '<link rel="api-catalog" href="/.well-known/api-catalog">',
    ...Object.entries(tags).map(([key,value])=>'<meta property="'+key+'" content="'+escape(value)+'">'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@TheTradMod">',
    '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
}

function put(path,data){
  writeFileSync('dist'+path,(typeof data==='string'?data.trim():JSON.stringify(data,null,2))+'\n');
}
function rss(posts){
  const entries=posts.map(({url,post,description})=>[
    '  <item>',
    '    <title>'+escape(post.title)+'</title>',
    '    <link>'+url+'</link><guid>'+url+'</guid>',
    '    <pubDate>'+new Date(isoDate(post)).toUTCString()+'</pubDate>',
    '    <description>'+escape(description)+'</description>',
    '  </item>'
  ].join('\n'));
  put('/feed.xml',[
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    '  <title>TradMod Writing</title><link>'+absolute('/writing/')+'</link>',
    '  <description>Articles by Abdul Rehman (TradMod)</description><language>en</language>',
    '  <atom:link href="'+absolute('/feed.xml')+'" rel="self" type="application/rss+xml"/>',
    ...entries,'</channel></rss>'
  ].join('\n'));
}

export function publish(){
  const posts=pages.filter(p=>p.post);
  const sections=pages.filter(p=>!p.post);
  const links=items=>items.map(p=>'- ['+p.name+']('+p.markdown+'): '+p.description).join('\n');
  const sitemap=absolute('/sitemap.xml');
  put('/sitemap.xml',['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(p=>'  <url><loc>'+escape(p.url)+'</loc></url>'),'</urlset>'].join('\n'));
  put('/robots.txt',[
    'User-agent: *','Allow: /','',
    'User-agent: OAI-SearchBot','User-agent: ChatGPT-User','User-agent: Claude-SearchBot',
    'User-agent: Claude-User','User-agent: PerplexityBot','User-agent: Perplexity-User','Allow: /','',
    'Sitemap: '+sitemap
  ].join('\n'));
  rss(posts);
  for(const p of pages)put(p.route+'index.md',p.content);
  put('/llms.txt',[
    '# TradMod — Abdul Rehman','> '+sections[0].description,
    '## Pages',links(sections),'## Articles',links(posts),
    '## Optional',
    '- [Full text]('+absolute('/llms-full.txt')+')\n- [Search index]('+absolute('/content.json')+
    ')\n- [RSS feed]('+absolute('/feed.xml')+')\n- [Sitemap]('+sitemap+')'
  ].join('\n\n'));
  put('/llms-full.txt',pages.map(p=>p.content).join('\n\n---\n\n'));
  put('/content.json',pages.map(({title,description,url,markdown,content})=>({title,description,url,markdown,content})));
  mkdirSync('dist/.well-known',{recursive:true});
  put('/.well-known/api-catalog',{linkset:[{
    anchor:absolute('/content.json'),
    'service-desc':[{href:absolute('/openapi.json'),type:'application/json'}],
    'service-doc':[{href:absolute('/llms.txt'),type:'text/plain'}]
  }]});
  const fields={title:{type:'string'},description:{type:'string'},url:{type:'string',format:'uri'},
    markdown:{type:'string',format:'uri'},content:{type:'string',description:'Page text in Markdown'}};
  const schema={type:'array',items:{type:'object',required:Object.keys(fields),properties:fields}};
  put('/openapi.json',{openapi:'3.1.0',info:{title:'TradMod public content',version:'1.0.0'},
    servers:[{url:origin}],paths:{'/content.json':{get:{operationId:'listPages',
      summary:'Read the public pages and articles by Abdul Rehman (TradMod). Filter the results locally.',
      responses:{200:{description:'Published pages',content:{'application/json':{schema}}}}}}}});
  const common='</sitemap.xml>; rel="sitemap"; type="application/xml", </.well-known/api-catalog>; rel="api-catalog", </feed.xml>; rel="alternate"; type="application/rss+xml"';
  put('/_headers',[
    '/assets/v1/*','  Cache-Control: public, max-age=31536000, immutable',
    '/.well-known/api-catalog','  Content-Type: application/linkset+json',
    '/feed.xml','  Content-Type: application/rss+xml; charset=utf-8',
    '/content.json','  Link: </openapi.json>; rel="service-desc"; type="application/json"',
    '  X-Robots-Tag: noindex',
    '/llms-full.txt','  X-Robots-Tag: noindex',
    ...pages.flatMap(p=>[p.route,
      '  Link: <'+p.markdown+'>; rel="alternate"; type="text/markdown", '+common,
      p.route+'index.md','  Content-Type: text/markdown; charset=utf-8',
      '  Link: <'+p.url+'>; rel="canonical"','  X-Robots-Tag: noindex'])
  ].join('\n'));
}
