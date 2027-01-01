// Run node generate.mjs to rebuild the static pages.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dialogLinks,writing,publications,publicationRow,link,entries,builds,contacts,writingRow,roles,linkedin} from './profile.mjs';
import {voices,voiceDate} from './voices.mjs';
import {metadata,publish,article,isoDate,escape} from './discovery.mjs';
import {markdown} from './markdown.mjs';
import {dirname} from 'node:path';
import {fileFor} from './paths.mjs';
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
const contactDialog = `<dialog id="detail-contact" aria-labelledby="detail-title-contact" aria-describedby="contact-note">
 <header><span>Abdul Rehman</span><form method="dialog"><button autofocus>Close</button></form></header>
 <h2 id="detail-title-contact">Connect</h2>
 <p id="contact-note">feel free to reach out to me :)</p>
 <div class="list">${dialogLinks.map(([label,handle,url])=>link(url,label+'<small>'+handle+'</small>')).join('')}</div>
</dialog>`;
// Keep the critical path to HTML and the preloaded font. Only inline the
// stylesheet and behavior used by this route, with no client-side rendering.
function output(route,current,body,source='',post=null){
 const reader=!!post;
 const file='dist'+fileFor(route,'html');
 mkdirSync(dirname(file),{recursive:true});
 const meta=metadata(route,current,post,markdown(route,current,source,post));
 const style=reader?'reader':current==='Home'?'home':'layout';
 const extra=reader?'reader':current==='Home'?'greeting':null;
 const script=read('dist/site.js')+'\n'+read('dist/connect.js')+(extra?'\n'+read('dist/'+extra+'.js'):'');
 writeFileSync(file,`${read('head.html')}${meta}
<style>
${read('dist/site.css')}
${read('dist/connect.css')}
${read('dist/'+style+'.css')}${current==='Portfolio'?read('dist/portfolio.css'):''}
</style>
</head>
<body class="${reader?'reader':slug(current)}" id="top">
${header(current)}
<main id="main">${body}</main>
<footer class="site-footer"><div class="bar">
 <nav id="contacts" aria-label="Social profiles and email">${contacts}</nav>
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
function voiceRow({name,role,date,excerpt,text}){
 const paragraphs=escape(text).split('\n\n').map(block=>{
  const lines=block.split('\n');
  const heading=lines.length>1?'<strong>'+lines.shift()+'</strong>':'';
  return '<p>'+heading+lines.join('<br>')+'</p>';
 }).join('\n');
 return `<details class="voice">
  <summary>
   <span class="excerpt">${escape(excerpt)}</span>
   <strong>${escape(name)}</strong>
   <time datetime="${date}">${voiceDate(date)}</time>
   <span class="position">${escape(role)}</span>
   <span class="toggle"><span>Read in full</span><span>Show less</span><span class="expand" aria-hidden="true"></span></span>
  </summary>
  <blockquote cite="${linkedin}">${paragraphs}</blockquote>
 </details>`;
}
output(page('Portfolio'),'Portfolio',`<header class="title">
  <div class="portfolio-heading">
   <h1>Portfolio</h1>
   <nav class="jumps" aria-label="On this page">
    <a href="#journey">Journey <small>${roles.length}</small></a>
    <a href="#voices">Voices from My Journey <small>${voices.length}</small></a>
   </nav>
  </div>
  <div class="portfolio-intro">${portfolio}</div>
 </header>
 <section id="journey" class="collection jobs" aria-labelledby="work">
  <header><h2 id="work">Journey</h2></header>
  <ol id="experience">${entries}</ol>
 </section>
 <section id="voices" class="collection" aria-labelledby="voices-heading">
  <header><h2 id="voices-heading">Voices from My Journey</h2>${link(linkedin,'LinkedIn')}</header>
  ${voices.map(voiceRow).join('\n')}
  <a class="back" href="#journey">Back to Journey</a>
 </section>`,portfolio);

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
