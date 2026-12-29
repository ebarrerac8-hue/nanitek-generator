import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import assert from 'node:assert/strict';import {engine} from './src/engine.js';import {make3mf,makeSTL} from './src/export.js';import {unzipSync,strFromU8} from 'fflate';
const font=readFileSync('public/fonts/Poppins-Bold.ttf');const generate=await engine(font.buffer.slice(font.byteOffset,font.byteOffset+font.byteLength));
function check(g){const e=new Map();for(let i=0;i<g.triangles.length;i+=3){let t=g.triangles.slice(i,i+3);assert.equal(new Set(t).size,3);for(let j=0;j<3;j++){let a=t[j],b=t[(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(',');let state=e.get(key)||[0,0];state[0]++;state[1]+=a<b?1:-1;e.set(key,state)}}for(const v of e.values()){assert.equal(v[0],2);assert.equal(v[1],0)}}
mkdirSync('samples',{recursive:true});for(const n of ['Ana','Daniel','Valentina','María José','Iñaki','Á','G','Alejandra Victoria','W','i','Ñ','Ana-María']){
 const a=generate(n);for(const g of [a.base,a.letters,a.merged])check(g);assert(a.width<=80.001&&a.height<=30.001);assert(a.volume>0);assert.equal(a.depth,3);const z=unzipSync(make3mf([a]));assert(strFromU8(z['3D/3dmodel.model']).includes('<components>'));assert.equal(makeSTL(a).length,84+a.merged.triangles.length/3*50);
 console.log(n,a.width.toFixed(2),a.height.toFixed(2),a.grams.toFixed(2),a.warnings.join('; '));if(['Ana','Daniel','Valentina'].includes(n)){writeFileSync('samples/'+n+'.3mf',make3mf([a]));writeFileSync('samples/'+n+'.stl',makeSTL(a))}
}
for(const p of [{side:'right',position:1},{side:'left',position:-1},{width:65,height:25,margin:2.2,hole:5,wall:3},{width:50,height:20,base:2,relief:.8}]){
 const a=generate('Daniel',p);for(const g of [a.base,a.letters,a.merged])check(g);assert(a.width<=(p.width||80)+.001&&a.height<=(p.height||30)+.001);console.log('Ajustes Daniel',JSON.stringify(p),'OK');
}
const classic=generate('Ana',{baseStyle:'classic',margin:2.2,wall:4});
const closed=generate('Ana',{baseStyle:'closed',margin:2.2,wall:4,background:'#F4AE0B',letters:'#000000'});
assert(closed.volume>classic.volume);check(closed.base);check(closed.merged);
writeFileSync('samples/Ana_base_cerrada.3mf',make3mf([closed]));
const flash=make3mf([closed],{flash:true,baseSlot:2,lettersSlot:1});
const fs=unzipSync(flash);const config=strFromU8(fs['Metadata/model_settings.config']);
assert(config.includes('key="extruder" value="2"'));assert(config.includes('value="Base"'));assert(config.includes('value="Letras"'));assert(!fs['Metadata/project_settings.config']);
writeFileSync('samples/Ana_Flash_prueba.3mf',flash);
console.log('Ana (margen 2.2 / pared 4), clásica vs cerrada:',classic.grams.toFixed(2),closed.grams.toFixed(2),'g');
for(const n of ['Noah','Sofía','Lucía','Mía','Joaquín','Ángel','Emma','Liam']){
 const a=generate(n);for(const g of [a.base,a.letters,a.merged])check(g);assert(a.width<=80.001&&a.height<=30.001);console.log('Silueta',n,a.width.toFixed(2),a.height.toFixed(2),a.grams.toFixed(2));
}
const adriana=generate('Ejemplo',{background:'#F4AE0B',letters:'#000000'});
const native=make3mf([adriana],{flash:true,baseSlot:2,lettersSlot:1});
const parts=unzipSync(native),root=strFromU8(parts['3D/3dmodel.model']),metaXml=strFromU8(parts['Metadata/model_settings.config']);
assert(root.includes('name="Application">BambuStudio-'));assert(root.includes('p:path="/3D/Objects/object_3.model"'));assert(parts['3D/Objects/object_3.model']);assert(parts['3D/_rels/3dmodel.model.rels']);assert(metaXml.includes('value="Base"')&&metaXml.includes('value="Letras"'));assert(!parts['Metadata/project_settings.config']);writeFileSync('samples/Ejemplo_Flash.3mf',native);writeFileSync('samples/Ejemplo_standard.3mf',make3mf([adriana]));console.log('Native Flash project layout OK');

for(const [n,lines] of [
 ['Ana Martínez',['Ana','Martínez']],
 ['Daniel López',['Daniel','López']],
 ['Valentina García',['Valentina','García']],
 ['María José | De León',['María José','De León']],
 ['Iñaki Núñez',['Iñaki','Núñez']],
 ['Ángel de la Cruz',['Ángel De La','Cruz']],
 ['Ana',['Ana']],
 ['Alejandra Victoria | Hernández Gómez',['Alejandra Victoria','Hernández Gómez']]
]){
 const a=generate(n,{layout:'double',height:35});
 assert.deepEqual(a.lines,lines);for(const g of [a.base,a.letters,a.merged])check(g);
 assert(a.width<=80.001&&a.height<=35.001);assert.equal(a.depth,3);
 const z=unzipSync(make3mf([a],{flash:true,baseSlot:2,lettersSlot:1}));
 assert(strFromU8(z['Metadata/model_settings.config']).includes('value="Letras"'));
 assert.equal(makeSTL(a).length,84+a.merged.triangles.length/3*50);
 console.log('Dos líneas',a.lines.join(' / '),a.width.toFixed(2),a.height.toFixed(2),a.grams.toFixed(2),a.warnings.join('; '));
}
assert.deepEqual(generate('Ana Martínez').lines,['Ana Martínez']);
assert.throws(()=>generate('Ana |',{layout:'double'}));
assert.throws(()=>generate('Ana',{height:35}));
for(const baseStyle of ['classic','closed','silhouette']){
 const a=generate('Ana Martínez',{layout:'double',height:40,side:'right',baseStyle});
 for(const g of [a.base,a.letters,a.merged])check(g);assert(a.width<=80.001&&a.height<=40.001);
}
