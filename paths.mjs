// Collection URLs keep their trailing slash. Individual information pages
// use Cloudflare's extensionless HTML routing, e.g. /about and /about.md.
export const fileFor=(route,extension)=>route+(route.endsWith('/')?'index':'')+'.'+extension;
