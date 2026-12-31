import {information} from './information.mjs';
import {absolute,article} from './discovery.mjs';
import {roles,writing,publications,socials,projects} from './profile.mjs';

// Convert the small set of tags used in the site's hand-written prose fragments.
// Navigation, search controls, copy buttons and dialogs are excluded by design.
const decode = s=>s.replaceAll('&nbsp;',' ').replaceAll('&quot;','"').replaceAll('&#39;',"'")
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const link = (label,path)=>'['+label+']('+absolute(path)+')';
function prose(html){
  const blocks=[];
  const text=html
    .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi,(_,body)=>{
      const code=decode(body.replace(/<[^>]+>/g,''));
      return '\n\n@@code'+(blocks.push('```\n'+code+'\n```')-1)+'@@\n\n';
    })
    .replace(/<(svg|button)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<a [^>]*>\s*(<img [^>]*>)\s*<\/a>/gi,'$1')
    .replace(/<img [^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/gi,(_,src,alt)=>'\n\n!'+link(alt,src)+'\n\n')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi,(_,href,label)=>link(label,href))
    .replace(/<h([1-6])[^>]*>/gi,(_,level)=>'\n\n'+'#'.repeat(+level)+' ')
    .replace(/<li\b[^>]*>/gi,'\n- ').replace(/<\/?code>/gi,'`')
    .replace(/<\/(?:p|h[1-6]|small|blockquote|figure|header|div|ul|ol)>/gi,'\n\n')
    .replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'')
    .replace(/[ \t]+/g,' ').replace(/^ +| +$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
  return decode(text).replace(/@@code(\d+)@@/g,(_,n)=>blocks[n]);
}
export function markdown(route,section,source,post){
  const sourceLink=link('Source',route);
  const heading='# '+(post?post.title:section==='Home'?'Abdul Rehman (TradMod)':section+' — Abdul Rehman (TradMod)');
  let body;
  if(post){
    body=['By '+link('Abdul Rehman (TradMod)','/')+' · '+post.date+' · '+post.topic,prose(source)];
  }else if(information[section]){
    body=[prose(source)];
  }else if(section==='Home'){
    body=[prose(source.replace(/^[\s\S]*?<\/div>/,'').replace(/<\/?h2>/g,'')),
      '## Site information',Object.keys(information).map(n=>'- '+link(n,'/'+n.toLowerCase())).join('\n'),
      '## Connect',socials.map(([name,handle,url])=>'- '+link(name+' · '+handle,url)).join('\n')];
  }else if(section==='Writing'){
    body=writing.map(p=>'## '+link(p.title,article(p))+'\n\n'+p.date+' · '+p.topic+'\n\n'+p.excerpt);
  }else if(section==='Research'){
    body=publications.map(p=>'## '+link(p.title,p.url)+'\n\n'+p.credit+' · '+p.publisher+'\n\n'+p.description);
  }else if(section==='Projects'){
    body=[prose(source).replace(/^### /,'## '),...projects.map(([name,desc,url])=>'## '+link(name,url)+'\n\n'+desc)];
  }else if(section==='Portfolio'){
    body=[prose(source.replace(/<h1>.*?<\/h1>/,'')), '## Experience',
      ...roles.map(r=>'### '+link(r.org,r.site)+' — '+r.title+'\n\n'+r.dates+(r.kind?' · '+r.kind:'')+
        '\n\n'+r.points.map(text=>'- '+prose(text)).join('\n'))];
  }else throw new Error('Missing Markdown template for '+section);
  return [heading,sourceLink,...body].join('\n\n');
}
