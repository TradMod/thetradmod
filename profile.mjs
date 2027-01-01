// Project repositories and published reports.
const gh='https://github.com/TradMod',audit=gh+'/Security-Audits';
const x='https://x.com/TheTradMod',li='https://www.linkedin.com/in/abdul-rehman-tradmod/';
const telegram='https://t.me/tradmodsec',email='abdee@thetradmod.com';
const socials=[
 ['Email',email,'mailto:'+email],
 ['LinkedIn','Abdul Rehman',li],
 ['GitHub','TradMod',gh],
 ['Telegram','@tradmodsec',telegram],
 ['X','@TheTradMod',x]
];
// Keep Instagram exclusive to the dialog, outside the footer and public indexes.
export const dialogLinks=[...socials,['Instagram','@thetradmod','https://www.instagram.com/thetradmod/']];
const contacts=socials.map(([label,handle,href])=>
 link(href,label).replace('<a ','<a title="'+handle+'" aria-label="'+label+' · '+handle+'" ')
).join('');
const projects=[
 ['WiseHat','Summarizes a bug bounty program’s rules so researchers can check the scope, rewards and reporting requirements at a glance.',gh+'/Wisehat'],
 ['WAGMI Pakistan','An NFT fundraiser I built in September 2022 for people affected by the floods in Pakistan.',gh+'/WagmiPakistan'],
 ['Simon Game','A browser memory game. Watch the sequence, then play it back as it grows one step at a time.',gh+'/Simon-Game']
];
const roles=[
 {
  org:'GregoAI',site:'https://grego.ai/',title:'Security Researcher & Exploit Developer',kind:'Full-time',dates:'Aug 2026 – Present',
  points:[
   'I review vulnerability reports from our AI agent and assess the technical evidence behind each finding.',
   'I use those reviews to improve the agent’s research workflow.',
   'My research covers software vulnerabilities, reverse engineering, binary exploitation and exploit development.'
  ]
 },
 {
  org:'Immunefi',site:'https://immunefi.com/',title:'Security Researcher & Triager',kind:'Full-time',dates:'Sep 2025 – May 2026',
  points:[
   'Triaged <strong>1,550+ reports</strong> across smart contracts and blockchains. I checked submissions for technical accuracy, filtered spam and ruled out false positives.',
   'Handled <strong>155+ mediations</strong> between researchers and protocol teams. I assessed exploitability and impact to inform payout decisions and walked teams through findings and potential fixes on calls.',
   'Served as lead triager and judge for the VeChain and Firedancer audit competitions. I set standards for escalating findings, assigning severity and meeting response deadlines.',
   'Worked on <strong>10+ security reviews</strong>. At TermMax, I led ongoing security reviews of pull requests for a protocol with over $95M in total value locked.',
   'Helped improve how the team ran proofs of concept, ranked researchers and tracked responsibility for reports throughout triage.'
  ]
 },
 {
  org:'BlockApex',site:'https://blockapex.io/',title:'Security Researcher',kind:'Contract',dates:'2025',
  points:[
   'Reviewed cross-chain bridges and governance for Aragon and LightLink, including the Toucan project.',
   'Assessed Meta Pool’s stablecoin, staking contracts and collateralized debt vaults.',
   'Combined static analysis with runtime testing and wrote reports outlining the findings and recommended fixes for developers.'
  ]
 },
 {
  org:'CODESPECT',site:'https://www.codespect.net/',title:'Cairo Security Researcher',kind:'Contract',dates:'2024 – 2025',
  points:[
   'Worked on collaborative Cairo audits for protocols on Starknet, alongside Solidity audits on EVM chains.',
   'Reviewed correctness, efficiency and security of order matching and settlement at <strong>RemusDEX</strong>, a Starknet order book exchange with over $5M in daily trading volume.',
   'Audited the Solidity contracts that manage token vesting and distribution for TokenTable.'
  ]
 },
 {
  org:'0xEquity',site:'https://app.0xequity.com/',title:'Security Engineer & Internal Auditor',kind:'Part-time',dates:'2024',
  points:[
   'Audited the marketplace and passkey wallet, reviewing business logic, upgrade mechanisms and the assumptions behind the protocol.',
   'Reviewed contracts for maintainability, gas efficiency and security as the team prepared for external audits.',
   'Gave developers ongoing feedback so they could address issues during development.'
  ]
 },
 {
  org:'Independent',site:audit,title:'Security Researcher',dates:'2023 – 2025',
  points:[
   '<strong>IDriss</strong> · Audited tipping and payment contracts used by over 50,000 people and processing thousands of dollars in transactions.',
   '<strong>Possum Labs</strong> · Expanded test coverage with Foundry and identified critical issues in a DeFi protocol with over $500K in total value locked.',
   '<strong>0xEquity</strong> · Audited marketplace contracts with $30K in total value locked.',
   'Responsibly disclosed three vulnerabilities in live protocols through Immunefi, covering Lido, WardenSwap and Hourglass.',
   'Finished in the top ten in <strong>five audit contests</strong> and reported 25+ high- and medium-severity issues across staking, bridges, decentralized exchanges and vaults.'
  ]
 },
 {
  org:'BuildMyDapp',site:'https://www.linkedin.com/company/build-my-dapp/',title:'Blockchain Developer Intern',kind:'Full-time',dates:'2022',
  points:[
   'Built and tested smart contracts with guidance from developers and mentors.',
   'Worked in a shared codebase and learned how the team used version control, coordinated changes and communicated throughout development.'
  ]
 }
];
function link(h,t){
 const external=h.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'';
 return '<a href="'+h+'"'+external+'>'+t+'</a>'
}
const builds=projects.map(([name,description,href])=>
 '<article class="entry"><h3>'+link(href,name)+'</h3><div><p>'+description+'</p></div></article>'
).join('');
const orgMarks={'GregoAI':'gregoai.webp','Immunefi':'immunefi.webp','CODESPECT':'codespect.webp','BlockApex':'blockapex.webp','0xEquity':'0xequity.webp','BuildMyDapp':'buildmydapp.webp'};
function mark(org){
 if(org==='Independent')return '<span aria-hidden="true" class="orgMark independent">TM<span>.</span></span>';
 const extra=org==='BuildMyDapp'?' buildLogo':'';
 return '<span aria-hidden="true" class="orgMark'+extra+'"><img src="/assets/v1/'+orgMarks[org]+'" alt="" width="44" height="44" loading="lazy" decoding="async"></span>'
}
const entries=roles.map(({org,site,title,kind,dates,points})=>
 '<li><details><summary>'+mark(org)+'<span class="role"><strong>'+(site?link(site,org):org)+'</strong><span>'+title+'</span>'+
 '<small>'+dates+(kind?' · '+kind:'')+'</small></span><span class="expand" aria-hidden="true"></span></summary>'+
 '<div class="roleInfo"><ul>'+points.map(point=>'<li>'+point+'</li>').join('')+'</ul></div></details></li>'
).join('');
// One entry per published article. Article files use the same name as their slug.
const writing=[
 {
  title:'How I helped someone avoid an MEV bot scam',
  image:'/writing/mev-bot-scam/card.png', imageAlt:'How I helped someone avoid an MEV bot scam by Abdul Rehman',
  description:'How a fake Remix site and a YouTube trading bot nearly cost a reader his ETH, and what the contract’s withdrawal function actually did.',
  date:'23 May 2025', modified:'2027-01-01', slug:'mev-bot-scam', minutes:3, topic:'Scam prevention',
  excerpt:'A while ago, a guy named Lewis reached out to me and asked if I could build him an MEV trading bot. I was in the middle of an audit, so I turned him down.'
 }
];
// Third-party publications go directly to their publishers. Credit is per publication.
const publications=[
 {title:'AcrossV3 Security Integration Guide',publisher:'B612 Security',credit:'Checklist author',description:'Part of the Interoperability Protocol Security Checklist.',url:'https://github.com/windhustler/Interoperability-Protocol-Security-Checklist/blob/main/audit-checklists/Across.md'},
];
function publicationRow({title,publisher,credit,url,description}){
 return '<article class="entry"><small><strong>'+publisher+'</strong><br>'+credit+'</small><div><h3>'+link(url,title)+'</h3><p>'+description+'</p></div></article>'
}
function writingRow({title,slug,date,minutes,topic,excerpt}){
 const published=new Date(date+' 00:00:00 UTC').toISOString().slice(0,10);
 return '<a class="entry" href="/writing/'+slug+'/"><small><time datetime="'+published+'">'+date+'</time><br><span><b>'+topic+' · </b>'+minutes+' min read</span></small>'+
  '<div><h3>'+title+'</h3><p>'+excerpt+'</p></div></a>'
}
export {li as linkedin,socials,projects,roles,writing,publications,publicationRow,link,entries,builds,contacts,writingRow};
