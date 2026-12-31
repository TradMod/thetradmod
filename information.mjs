// Public information pages use the same profile links as the footer and dialog.
import {socials,link} from './profile.mjs';
const channels=new Map(socials.map(([name,handle,url])=>[name,link(url,name==='Email'?handle:name)]));
const email=channels.get('Email');

export const information={
  About:{
    type:'AboutPage',
    title:'About Abdul Rehman (TradMod) — Security Researcher',
    description:'How Abdul Rehman went from building PodShip to reviewing smart contracts, triaging reports at Immunefi and working on vulnerability research at GregoAI.',
    body:`<p>I’m Abdul Rehman. I go by TradMod online, and I work as a security researcher at <a href="https://grego.ai/">GregoAI</a>. I review findings from AI agents and check whether the evidence supports what they claim.</p>
<h2>From building to reviewing</h2>
<p>Before moving into security, I built <a href="/projects/#podship">PodShip</a>. I led the team and wrote the smart contracts that let listeners tip podcast creators and collect episodes. We won prizes at Chainlink in 2022 and ETHGlobal in 2023.</p>
<p>I later reviewed smart contracts as an independent researcher. At Immunefi, I triaged 1,550+ reports and handled 155+ mediations between researchers and protocol teams. My <a href="/portfolio/">portfolio</a> has the details of those roles.</p>
<h2>What I write about</h2>
<p>I like to explain the decisions behind a finding. In <a href="/writing/mev-bot-scam/">the story of an MEV bot scam</a>, the question was simple. If you fund the bot and then withdraw, who actually gets the money?</p>`
  },
  Contact:{
    type:'ContactPage',
    title:'Contact Abdul Rehman — TradMod',
    description:'Reach Abdul Rehman by email or find his public profiles. Send a correction to an article, ask about a project or get in touch about his research.',
    body:`<p>You can reach me, Abdul Rehman, at ${email}. I use TradMod on GitHub and TheTradMod on X. The links on this page are the profiles I use.</p>
<h2>Questions and corrections</h2>
<p>If you spotted a mistake in <a href="/writing/">an article</a>, please send the link and the sentence you’re referring to. A source I can check is especially helpful. For a question about <a href="/projects/">a project</a>, include its name and a link to the relevant public documentation or issue.</p>
<h2>Research enquiries</h2>
<p>For a conversation about my <a href="/research/">research</a> or a collaboration, a short description of the topic and what you’d like to discuss is enough. Please leave out credentials, private keys and confidential reports. If you need to report a vulnerability in somebody else’s product, use that project’s official disclosure channel.</p>
<h2>Public profiles</h2>
<p>${channels.get('LinkedIn')} · ${channels.get('GitHub')} · ${channels.get('Telegram')} · ${channels.get('X')}</p>`
  },
  Privacy:{
    type:'WebPage',
    title:'Privacy on thetradmod.com — TradMod',
    description:'What happens when you read a page, use the search tool, follow an external link or contact Abdul Rehman through this site.',
    body:`<p>You can read this site without signing in. The pages load their fonts and images from this domain. I don’t use advertising cookies.</p>
<h2>Page requests</h2>
<p>Cloudflare delivers these pages. When your browser requests a file, Cloudflare can process your IP address, the requested URL and browser information to deliver the response and manage traffic. You can read more in <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a>.</p>
<p>Cloudflare may also add a <a href="https://developers.cloudflare.com/web-analytics/">Web Analytics</a> script to the page. It reports page views and performance measurements, such as how quickly the page loads, to Cloudflare.</p>
<h2>Search and sharing</h2>
<p>The agent search tool downloads a public list of pages and filters it in your browser. The site doesn’t send the words you search for to a server. Your browser or AI assistant may handle your query under its own privacy settings. The copy buttons write to your clipboard only when you use them.</p>
<h2>Links and email</h2>
<p>When you follow a link to another site, that site’s privacy practices apply. An email link opens your mail app. If you send a message, I receive your address and what you include. For questions about this page, email ${email}.</p>`
  }
};
