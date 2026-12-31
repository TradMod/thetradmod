(() => {
const $=id=>document.getElementById(id); let resetLink;
$('copyLink').onclick=async()=>{
 const label=$('copyLink').querySelector('span');
 try{await navigator.clipboard.writeText(location.href);label.textContent='Link copied'}
 catch{window.prompt('Copy article link',location.href);return}
 clearTimeout(resetLink);resetLink=setTimeout(()=>label.textContent='Copy link',2000)
};
$('storyBody').addEventListener('click',async e=>{
 const button=e.target.closest('.copyCode');
 if(!button)return;
 const code=button.closest('.snippet').querySelector('code');
 try{await navigator.clipboard.writeText(code.textContent);button.textContent='Copied'}
 catch{window.getSelection().selectAllChildren(code);button.textContent='Selected'}
 setTimeout(()=>button.textContent='Copy',2000)
});
const progress=$('readingProgress');
const updateProgress=()=>{
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';
};
addEventListener('scroll',updateProgress,{passive:true});
new ResizeObserver(updateProgress).observe(document.body);
updateProgress();
})();
(() => {
 const links = [...document.querySelectorAll('.chapters a')];
 if (!links.length) return;
 const headings = links.map(a=>document.getElementById(a.hash.slice(1)));
 const highlight=()=>{
  const current = headings.findLastIndex(el=>el.getBoundingClientRect().top < innerHeight*.37);
  links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 };
 addEventListener('scroll',highlight,{passive:true});
 highlight();
})();

/* Links still open the original image if scripting is unavailable. */
(() => {
 const links = [...document.querySelectorAll('.evidence')];
 if (!links.length || !window.HTMLDialogElement) return;
 const viewer = document.createElement('dialog');
 viewer.className = 'viewer';
 viewer.setAttribute('aria-label','Enlarged screenshot');
 viewer.innerHTML = '<header><small></small><button type="button" class="zoom">Zoom in</button><form method="dialog"><button autofocus>Close</button></form></header><div class="viewport"><img alt=""></div>';
 document.body.append(viewer);
 const img = viewer.querySelector('img');
 const zoom = viewer.querySelector('.zoom');
 const pane = viewer.querySelector('.viewport');
 const setZoom = on => {
  pane.classList.toggle('expanded',on);
  zoom.textContent = on ? 'Fit image' : 'Zoom in';
  pane.scrollLeft = pane.scrollTop = 0;
 };
 zoom.addEventListener('click',()=>setZoom(!pane.classList.contains('expanded')));
 links.forEach((link, i) => {
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click', event=>{
   if(event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
   event.preventDefault();
   const source=link.querySelector('img');
   setZoom(false);
   viewer.style.setProperty('--ratio',source.getAttribute('width')/source.getAttribute('height'));
   img.alt=source.alt;
   img.src=link.href;
   viewer.querySelector('small').textContent='Image '+(i+1)+' of '+links.length;
   viewer.showModal();
  });
 });
 viewer.addEventListener('click',event=>{
  if (event.target === viewer) viewer.close();
  if (event.target === img) setZoom(!pane.classList.contains('expanded'));
 });
})();
