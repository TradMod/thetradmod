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
