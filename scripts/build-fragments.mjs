import {readFile,mkdir,writeFile} from 'node:fs/promises';
await mkdir('fragments',{recursive:true});
for(const name of ['index','projects','academics','blogs']){
 const html=await readFile(name+'.html','utf8');
 const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i);
 if(!main) throw Error('Missing main: '+name);
 const head=html.slice(0,html.indexOf('</head>'));
 const styles=[...html.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map(m=>m[0]);
 const scripts=[...html.slice(html.indexOf('</main>')+7).matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>!s.includes('api.counterapi.dev'));
 const art=html.match(/<body[^>]*>[\s\S]*?<\/a>([\s\S]*?)<header\b/i)?.[1]||'';
 const meta=[...head.matchAll(/<meta\s+(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*>|<link\s+(?:rel="canonical"|rel="alternate"[^>]*hreflang)[^>]*>/gi)].map(m=>m[0]);
 const title=head.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'';
 await writeFile('fragments/'+name+'.json',JSON.stringify({main:main[0],styles,scripts,art,meta,title}));
}
