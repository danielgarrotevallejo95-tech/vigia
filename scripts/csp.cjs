'use strict';
const {createHash}=require('node:crypto');
function aplicarCSP(doc){
 const hashes=[...new Set([...doc.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>"'sha256-"+createHash('sha256').update(m[1].replace(/\r\n?/g,'\n')).digest('base64')+"'"))];
 const policy=["default-src 'none'","script-src "+(hashes.length?hashes.join(' '):"'none'"),"style-src 'self' 'unsafe-inline'","img-src 'self' data:","font-src 'self' data:","connect-src 'self'","worker-src 'self'","manifest-src 'self'","object-src 'none'","base-uri 'none'","form-action 'none'","frame-src 'none'"].join('; ');
 return doc.replace(/<head>/i,'<head>\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">\n<meta name="referrer" content="no-referrer">');
}
module.exports={aplicarCSP};
