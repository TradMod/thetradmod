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
