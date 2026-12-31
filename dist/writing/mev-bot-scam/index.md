# How I helped someone avoid an MEV bot scam

[Source](https://thetradmod.com/writing/mev-bot-scam/)

By [Abdul Rehman (TradMod)](https://thetradmod.com/) · 23 May 2025 · Scam prevention

A while ago, a guy named Lewis reached out to me and asked if I could build him an MEV trading bot. I was in the middle of an audit, so I turned him down.

A few days later, Lewis came back with a bot he’d found on YouTube. He wanted to know if it was safe to run and where his ETH would go if he funded it. I agreed to take a quick look at the contract.

He sent me the code, the Remix IDE link and the YouTube video. I noticed two red flags right away.

The Remix IDE URL looked shady, and the site was clearly a clone. The YouTube video had only bot-generated comments, all praising the uploader. No real technical questions, no discussions about errors.

![Lewis explains that he copied the contract from a YouTuber and is unsure where his ETH will be sent.](https://thetradmod.com/writing/mev-bot-scam/question.webp)

![Lewis shares the code, a lookalike Remix address and the name of the YouTube channel.](https://thetradmod.com/writing/mev-bot-scam/links.webp)

At this point, I was pretty sure that it was a scam, but I decided to dig deeper to understand how it worked.

I watched the video, which instructed viewers to deploy a contract, fund it, and let the “bot” generate profits. Afterward, you were supposed to withdraw those profits using the withdrawal function.

The contract had over 1,000 lines of unnecessary code. It looked like it was interacting with Uniswap V3, scanning the mempool and filtering liquidity. None of it actually worked as advertised.

The answer to Lewis’s question was in the `withdrawal()` function.

![The withdrawal function sends the contract’s full balance to the address returned by the manager.](https://thetradmod.com/writing/mev-bot-scam/withdrawal.webp)

Instead of paying Lewis his profits, the function would send the contract’s entire balance to the address returned by a hardcoded call to `manager.disconnectnodeRetriveProfits()`. That was the scammer’s address.

To confirm this, I deployed the contract off-chain in the real Remix IDE and called the withdrawal function. As expected, the entire test balance went straight to the scammer’s address.

I also did some quick on-chain analysis of the recipient address. Unfortunately, the transaction history showed that many users had already fallen for the trap.

Once I’d confirmed it was a scam, I messaged Lewis right away. I explained how it worked and advised him to stay away from it.

![My message warning Lewis about the contract and pointing out the difference between the two Remix addresses.](https://thetradmod.com/writing/mev-bot-scam/warning.webp)

![Lewis wrote, “Thank you for your time I really appreciate it you probably just saved me 2k.”](https://thetradmod.com/writing/mev-bot-scam/thank-you.webp)

![My reply to Lewis, “No problem mate. Happy to help you save some bucks :) Stay Safe!”](https://thetradmod.com/writing/mev-bot-scam/reply.webp)

A few days after that, I stumbled upon a blog post by [@trust__90](https://x.com/trust__90) about this same scam. It’s worth a read. He explains how the fake Remix site was used, tracks down the manager contract and goes into much more technical detail. [trust-security.xyz/post/beware-of](https://t.co/BSa7hOaqgp)

Trust’s post covers a different video and different contracts, but the scam is the same.

I strongly feel that as security researchers, it’s our responsibility to raise awareness about scams like these. Unfortunately, Web3 is full of scammers, and that makes it harder for newcomers to trust blockchain systems. Let’s keep exposing these scams and educating people about how they work so we can have blockchain adoption on a mass scale.

Thanks! Stay safe, guys :)

[Originally posted on X](https://x.com/TheTradMod/status/1925686910594249177)
