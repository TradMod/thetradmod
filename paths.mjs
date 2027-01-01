// Canonical collection URLs end in a slash and use index files.
export const fileFor=(route,extension)=>route+(route.endsWith('/')?'index':'')+'.'+extension;
