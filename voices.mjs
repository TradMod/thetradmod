// LinkedIn recommendations in display order. Each excerpt is a complete sentence from its original.
export const voices=[
 {
  name:'Travin Keith', role:'Entrepreneur, Consultant, and Advisor', date:'2026-07-13',
  excerpt:"His initiative to learn more was also very much appreciated as it improved efficiency over time.",
  text:`During my time advising and working with the mediation team, which handled disputes between security researchers and clients of Immunefi, I had worked significantly with Abdul who provided technical consultation expertise. I was always impressed with his dedication to detail and work ethic with regards to providing me with the information I needed in order to be able to give the mediation team the necessary advice to take cases, especially the most difficult ones, forward. His initiative to learn more was also very much appreciated as it improved efficiency over time.`
 },
 {
  name:'Daniele Mariani', role:'Lead Technical Project Manager at Immunefi', date:'2026-07-05',
  excerpt:"I'd confidently work with Abdul again and recommend him to any team looking for a sharp, dependable, and proactive security professional.",
  text:`I had the pleasure of working with Abdul during his time at Immunefi where we collaborated closely on security code reviews.

Technical Proficiency
Abdul's work as a security reviewer was thorough and high quality. He delivered well-structured reports with clear findings and recommendations, even when dealing with extended code bases and dependencies, he went beyond the obvious to surface meaningful security insights.

Teamwork & Collaboration
Abdul was genuinely easy to work with. He communicated proactively, looped in the right people at the right time, and never left you guessing on status. When a security request came in on a weekend, he flagged his availability upfront and followed through the next day, a small thing, but it speaks to his reliability.

Ownership & Initiative
What stood out most was Abdul's ownership mentality. He didn't just execute tasks, he thought ahead, flagged edge cases, and proposed process improvements unprompted. He was a great partner for iterating on new ideas and finding better ways to do things.

I'd confidently work with Abdul again and recommend him to any team looking for a sharp, dependable, and proactive security professional.`
 },
 {
  name:'Ihtisham Ullah', role:'Blockchain Security Triager at Pashov Audit Group', date:'2026-06-30',
  excerpt:"Working with Abdul Rehman for the past three years has been really inspiring, insightful and amazing.",
  text:`Working with Abdul Rehman for the past three years has been really inspiring, insightful and amazing.

Learned so many things while collaborating with you him various projects either it's hackathon or any audit engagement.

Wishing you all the best for your next journey and I believe you will excel at new things you are doing.

Best of Luck Ser!

Kind Regards.`
 },
 {
  name:'Rudra Singh', role:'Previously Security Engineer @ Immunefi', date:'2026-06-28',
  excerpt:"I highly recommend Abdul as he is one of the most technically skilled people I've worked with in smart contract security.",
  text:`I had the opportunity to work with Abdul on some of the most challenging security reports on Immunefi, where he led the technical assessments that resulted in multiple four-figure payouts. I highly recommend Abdul as he is one of the most technically skilled people I've worked with in smart contract security.`
 },
];

const dateFormat=new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'});
export const voiceDate=date=>dateFormat.format(new Date(date));
