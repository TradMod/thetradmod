// Run node generate.mjs to rebuild the static pages.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {socials,writing,publications,publicationRow,link,entries,builds,contacts,writingRow} from './profile.mjs';
const read = path=>readFileSync(path,'utf8');
const groups = ['Home','Writing','Research','Projects','Portfolio'];
const slug = name=>name.toLowerCase();
const page = name=>name==='Home'?'/':'/'+slug(name)+'/';
const article = post=>'/writing/'+post.slug+'/';
const brand = `<a href="/" class="brand" aria-label="TradMod home">TradMod<span>.</span></a>`;

function header(current){
 const anchors=groups.map(name=>`<a href="${page(name)}"${name===current?' aria-current="page"':''}>${name}</a>`).join('');
 return `<a class="skip" href="#main">Skip to content</a>
 <header class="mast"><div class="bar">
  ${brand}
  <nav class="sections" aria-label="Main">${anchors}</nav>
  <button class="contact" type="button" aria-controls="detail-contact" aria-haspopup="dialog">Connect</button>
 </div></header>`
}
const contactDialog = `<dialog id="detail-contact" aria-labelledby="detail-title-contact">
 <header><span>Abdul Rehman</span><form method="dialog"><button autofocus>Close</button></form></header>
 <h2 id="detail-title-contact">Connect</h2>
 <div class="list">${socials.map(([label,handle,url])=>link(url,label+'<small>'+handle+'</small>')).join('')}</div>
</dialog>`;
function output(route,title,current,body,reader=false,description=''){
 const dir='dist'+route;
 mkdirSync(dir,{recursive:true});
 const head=read('head.html').replace(/<title>.*?<\/title>/,'<title>'+title+'</title>');
 writeFileSync(dir+'index.html',`${description?head.replace(/(<meta name="description" content=")[^"]+/, '$1'+description):head}
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/${reader?'reader':'layout'}.css">
<script src="/site.js" defer></script>
${reader?'<script src="/reader.js" defer></script>':current==='Home'?'<script src="/greeting.js" defer></script>':''}
</head>
<body class="${reader?'reader':slug(current)}" id="top">
${header(current)}
<main id="main">${body}</main>
<footer class="site-footer"><div class="bar">
 <nav id="contacts" aria-label="Social profiles and email">${contacts}</nav>
 <small>© 2027 Abdul Rehman</small>
</div></footer>
${contactDialog}
</body></html>`)
}
output('/','Abdul Rehman — Security Researcher','Home',`
 <section id="home" aria-labelledby="name">
  ${read('bio.html')}
 </section>`);

function section(name,description,heading,tools,body){
 output(page(name),name+' — TradMod',name,`<header class="title">
  <h1>${name}</h1><p>${description}</p></header>
  <section class="collection" aria-labelledby="subhead">
  <header><h2 id="subhead">${heading}</h2>${tools}</header>
  ${body}</section>`)
}
const searchable=writing.length>1;
section('Writing','Thoughts, ideas and stories I find worth sharing.','Posts',searchable?read('search.html'):'',
 '<div id="archive">'+writing.map(writingRow).join('')+
 (searchable?'<p class="empty" hidden>No posts found. <button type="button">Clear search</button></p>':'')+'</div>');
section('Research','Technical Research &amp; Contributions and vulnerability disclosures.','Contributions','',
 `<div id="publications">${publications.map(publicationRow).join('')}</div>`);
section('Projects','I’m always building something. Here’s what I’ve shipped.','Selected projects','',
 `<div id="builds">${read('podship.html')}${builds}</div>`);
output(page('Portfolio'),'Portfolio — TradMod','Portfolio',read('portfolio.html')+`
 <section class="collection jobs" aria-labelledby="work">
  <header><h2 id="work">Experience</h2></header>
  <ol id="experience">${entries}</ol>
 </section>`);

for(const post of writing){
 const back='<a href="/writing/">Back to Writing</a>';
 const byline=post.date+' · '+post.minutes+' min read';
 const chapters=[];
 const text=read(post.slug+'.html')
  .replace(/<h2>(.+?)<\/h2>/g,(_,heading)=>{
   const id=heading.toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-');
   chapters.push(`<a href="#${id}">${heading}</a>`);
   return `<h2 id="${id}">${heading}</h2>`
  });
 const contents=chapters.length?`<nav class="chapters" aria-label="Contents"><small>Contents</small>${chapters.join('')}</nav>`:'';
 const reader=`<div id="readingProgress" aria-hidden="true"></div>
 <article><header class="title"><h1 id="storyTitle">${post.title}</h1></header>
 <div class="byline"><span>${byline}</span><button type="button" id="copyLink">${read('copy.svg')}<span aria-live="polite">Copy link</span></button></div>
 <div class="story-layout">${contents}<div id="storyBody">${text}</div></div></article>
 <nav class="story-end" aria-label="Article navigation">${back}<a href="#top">Back to top</a></nav>`;
 output(article(post),post.title+' — TradMod','Writing',reader,true,post.excerpt);
}
