const fs=require('fs'),path=require('path'),z=require('zlib'),deps=path.resolve(__dirname,'node_modules');
const wasm=fs.readFileSync('core.wasm'),imports=WebAssembly.Module.imports(new WebAssembly.Module(wasm));console.log(wasm.length,imports);
if(imports.some(i=>!['sine','cosine'].includes(i.name))) throw Error("unexpected imports");
const tx=Object.fromEntries(fs.readdirSync('festival/textures').filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync('festival/textures/'+f).toString('base64')]));
const bank=Object.fromEntries(['ready','battle','boss','win','loss'].map(k=>[k,fs.readFileSync('mix/'+k+'.mp3').toString('base64')]))
const js=require(path.join(deps,'esbuild')).buildSync({entryPoints:['main.js'],nodePaths:[deps],bundle:true,minify:true,write:false,format:'iife',banner:{js:"{const COURT='data:image/webp;base64,"+fs.readFileSync('court.webp').toString('base64')+"';"},footer:{js:'}'},define:{PARADE:JSON.stringify(fs.readFileSync("parade.mp3").toString("base64")),SUNFIELD:JSON.stringify(fs.readFileSync("sun.bin").toString("base64")),PROBES:JSON.stringify(fs.readFileSync('frost.bin').toString('base64')),PARKTEXTURES:JSON.stringify(tx),WASM:JSON.stringify(wasm.toString('base64')),SCOREBANK:JSON.stringify({ready:bank.ready})}}).outputFiles[0].contents;
const festival=Buffer.alloc(0);
const template=fs.readFileSync('layout.htm','utf8').replace('PARKBODY',festival.toString('base64')).replace('EXTRACSS',fs.readFileSync('modes.css','utf8')+fs.readFileSync('rites38.css','utf8')+fs.readFileSync('extra41.css','utf8')).replace('</style>',fs.readFileSync('gameplay.css','utf8')+fs.readFileSync('v2.css','utf8')+fs.readFileSync('deck.css','utf8')+fs.readFileSync('pact.css','utf8')+fs.readFileSync('front.css','utf8')+fs.readFileSync('fan.css','utf8')+'</style>').replace('LICENSE',fs.readFileSync('THREE-LICENSE.txt','utf8'))
const packed=z.gzipSync(js,{level:9}).toString('base64')
const boot=fs.readFileSync('boot.htm','utf8').replace('TOTALCORE',packed.length).replace('CARD_ART',()=>fs.readFileSync('deck.js','utf8').split('export function installDeck')[0])
const emit=code=>'<script>'+code+';document.currentScript.remove()</script>'
let stream=packed.match(/.{1,98304}/g).map(s=>emit("frostBoot.part('"+s+"')")).join('')+emit('frostBoot.run()')
for(const k of ['gather','strike','battle','boss','win','loss']){
 const asset=bank[k]||'data:image/webp;base64,'+fs.readFileSync(k+'.webp').toString('base64')
 stream+=emit('frostBoot.give('+JSON.stringify(k)+','+JSON.stringify(asset)+')')
}
const out=template.replace('<canvas>',()=>boot+'<canvas>').replace('STREAM_GAME',()=>stream)
fs.writeFileSync('Frost.html',out)
console.log('core end',out.indexOf('frostBoot.run()'),'full',fs.statSync('Frost.html').size)

