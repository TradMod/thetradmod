const $=s=>document.querySelector(s);
const each=(s,fn)=>document.querySelectorAll(s).forEach(fn);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const contact=$('#detail-contact');
$('.contact').addEventListener('click',()=>{
 contact.showModal();
 contact.scrollTop=0;
});
contact.addEventListener('click',e=>{
 if(e.target!==contact)return;
 const r=contact.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)contact.close();
});
const query=$('#query');
if(query){
 const rows=[...document.querySelectorAll('#archive .entry')];
 const empty=$('#archive .empty');
 const filter=()=>{
  const term=query.value.trim().toLowerCase();
  rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(term));
  empty.hidden=rows.some(row=>!row.hidden);
 };
 query.addEventListener('input',filter);
 addEventListener('pageshow',filter);
 empty.querySelector('button').onclick=()=>{query.value='';filter();query.focus()};
}
each('details',item=>item.addEventListener('toggle',()=>{
 if(!item.open)return;
 const box=item.getBoundingClientRect();
 if(box.bottom>innerHeight-22)item.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}));

// A read-only WebMCP tool. Search terms stay in the browser and the index
// is fetched only when an agent actually invokes the tool.
// Older WebMCP clients expose the same method on navigator.
const context=document.modelContext ?? navigator.modelContext;
if(context?.registerTool){
 const tool={
  name:'search_tradmod',
  description:'Search Abdul Rehman’s public portfolio, projects, research and articles. Returns excerpts, source URLs and Markdown links. Omit query to list pages.',
  inputSchema:{type:'object',properties:{query:{type:'string',maxLength:200}},additionalProperties:false},
  annotations:{readOnlyHint:true},
  async execute({query=''},{signal}={}){
   try{
    const response=await fetch('/content.json',{signal,credentials:'omit'});
    if(!response.ok)throw new Error();
    const pages=await response.json();
    const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const results=[];
    for(const {title,description,url,markdown,content} of pages){
     const text=[title,description,content].join(' ').toLowerCase();
     if(!terms.every(term=>text.includes(term)))continue;
     const i=terms.length?content.toLowerCase().indexOf(terms[0]):-1;
     const excerpt=i<0?description:content.slice(Math.max(0,i-90),i+190).trim();
     results.push({title,url,markdown,excerpt});
    }
    const score=item=>terms.filter(term=>item.title.toLowerCase().includes(term)).length;
    return {results:results.sort((a,b)=>score(b)-score(a))};
   }catch{
    return {error:'Unable to load the search index. See /llms.txt for page links.'};
   }
  }
 };
 Promise.resolve().then(()=>context.registerTool(tool))
  .catch(()=>console.warn('WebMCP unavailable. Public pages are listed at /llms.txt.'));
}
