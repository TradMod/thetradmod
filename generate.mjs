// Run node generate.mjs to rebuild the static pages.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {socials,writing,publications,publicationRow,link,entries,builds,contacts,writingRow} from './profile.mjs';
import {metadata,publish,article,isoDate,escape} from './discovery.mjs';
import {markdown} from './markdown.mjs';
import {dirname} from 'node:path';
import {fileFor} from './paths.mjs';
import {information} from './information.mjs';
const read = path=>readFileSync(path,'utf8');
const groups = ['Home','Writing','Research','Projects','Portfolio'];
const slug = name=>name.toLowerCase();
const page = name=>name==='Home'?'/':'/'+slug(name)+'/';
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
// Keep the critical path to HTML and the preloaded font. Only inline the
// stylesheet and behavior used by this route, with no client-side rendering.
function output(route,current,body,source='',post=null){
 const reader=!!post;
 const file='dist'+fileFor(route,'html');
 mkdirSync(dirname(file),{recursive:true});
 const meta=metadata(route,current,post,markdown(route,current,source,post));
 const style=reader?'reader':information[current]?'information':current==='Home'?'home':'layout';
 const more=Object.keys(information).map(name=>
   `<a href="/${slug(name)}"${current===name?' aria-current="page"':''}>${name}</a>`).join('');
 const extra=reader?'reader':current==='Home'?'greeting':null;
 const script=read('dist/site.js')+(extra?'\n'+read('dist/'+extra+'.js'):'');
 writeFileSync(file,`${read('head.html')}${meta}
<style>
${read('dist/site.css')}
${read('dist/'+style+'.css')}
</style>
</head>
<body class="${reader?'reader':information[current]?'information':slug(current)}" id="top">
${header(current)}
<main id="main">${body}</main>
<footer class="site-footer"><div class="bar">
 <nav id="contacts" aria-label="Social profiles and email">${contacts}</nav>
 <nav class="info-links" aria-label="Site information">${more}</nav>
 <small>© 2027 Abdul Rehman</small>
</div></footer>
${contactDialog}
<script>
${script}
</script>
</body></html>`)
}
const bio=read('bio.html');
const featured=read('podship.html');
const portfolio=read('portfolio.html');
output('/','Home',`
 <section id="home" aria-labelledby="name">
  ${bio}
 </section>`,bio);

function section(name,description,heading,tools,body,source){
 output(page(name),name,`<header class="title">
  <h1>${name}</h1><p>${description}</p></header>
  <section class="collection" aria-labelledby="subhead">
  <header><h2 id="subhead">${heading}</h2>${tools}</header>
  ${body}</section>`,source)
}
const searchable=writing.length>1;
section('Writing','Thoughts, ideas and stories I find worth sharing.','Posts',searchable?read('search.html'):'',
 '<div id="archive">'+writing.map(writingRow).join('')+
 (searchable?'<p class="empty" hidden>No posts found. <button type="button">Clear search</button></p>':'')+'</div>');
section('Research','Technical Research &amp; Contributions and vulnerability disclosures.','Contributions','',
 `<div id="publications">${publications.map(publicationRow).join('')}</div>`);
section('Projects','I’m always building something. Here’s what I’ve shipped.','Selected projects','',
 `<div id="builds">${featured}${builds}</div>`,featured);
output(page('Portfolio'),'Portfolio',portfolio+`
 <section class="collection jobs" aria-labelledby="work">
  <header><h2 id="work">Experience</h2></header>
  <ol id="experience">${entries}</ol>
 </section>`,portfolio);

for(const [name,{body}] of Object.entries(information)){
 output('/'+slug(name),name,`<article class="info"><h1>${name}</h1>
${body}</article>`,body);
}

for(const post of writing){
 const back='<a href="/writing/">Back to Writing</a>';
 const byline='<time datetime="'+isoDate(post)+'">'+post.date+'</time> · '+post.minutes+' min read · <a rel="author" href="/">Abdul Rehman</a>';
 const chapters=[];
 const text=read(post.slug+'.html')
  .replace(/<h2>(.+?)<\/h2>/g,(_,heading)=>{
   const id=heading.toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-');
   chapters.push(`<a href="#${id}">${heading}</a>`);
   return `<h2 id="${id}">${heading}</h2>`
  });
 const contents=chapters.length?`<nav class="chapters" aria-label="Contents"><small>Contents</small>${chapters.join('')}</nav>`:'';
 const reader=`<div id="readingProgress" aria-hidden="true"></div>
 <article><header class="title"><h1 id="storyTitle">${escape(post.title)}</h1></header>
 <div class="byline"><span>${byline}</span><button type="button" id="copyLink">${read('copy.svg')}<span aria-live="polite">Copy link</span></button></div>
 <div class="story-layout">${contents}<div id="storyBody">${text}</div></div></article>
 <nav class="story-end" aria-label="Article navigation">${back}<a href="#top">Back to top</a></nav>`;
 output(article(post),'Writing',reader,text,post);
}

publish();
