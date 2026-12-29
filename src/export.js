import { zipSync, strToU8 } from 'fflate';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const f=n=>String(+n.toFixed(6));
const xmlHead='<?xml version="1.0" encoding="UTF-8"?>';
function meshXml(g){let v='',t='';for(let i=0;i<g.vertices.length;i+=3)v+='<vertex x="'+f(g.vertices[i])+'" y="'+f(g.vertices[i+1])+'" z="'+f(g.vertices[i+2])+'"/>';for(let i=0;i<g.triangles.length;i+=3)t+='<triangle v1="'+g.triangles[i]+'" v2="'+g.triangles[i+1]+'" v3="'+g.triangles[i+2]+'"/>';return '<mesh><vertices>'+v+'</vertices><triangles>'+t+'</triangles></mesh>'}
export function make3mf(models, options={}){
 const flash=options.flash===true; const baseSlot=Number(options.baseSlot??1), lettersSlot=Number(options.lettersSlot??2);
 if(flash&&(![1,2,3,4].includes(baseSlot)||![1,2,3,4].includes(lettersSlot)||baseSlot===lettersSlot))throw Error("Elige dos números de filamento distintos del 1 al 4.");
 let objs='',items='',settings='',instances='',id=1,y=0;for(const a of models){const mat=id++,b=id++,l=id++,assembly=id++;objs+='<basematerials id="'+mat+'"><base name="Base" displaycolor="'+a.params.background.toUpperCase()+'FF"/><base name="Letras" displaycolor="'+a.params.letters.toUpperCase()+'FF"/></basematerials>';
 objs+='<object id="'+b+'" type="model" name="'+esc('Base')+'" pid="'+mat+'" pindex="0">'+meshXml(a.base)+'</object><object id="'+l+'" type="model" name="'+esc('Letras')+'" pid="'+mat+'" pindex="1">'+meshXml(a.letters)+'</object><object id="'+assembly+'" type="model" name="'+esc(a.name)+'"><components><component objectid="'+b+'"/><component objectid="'+l+'"/></components></object>';
 if(flash){const matrix='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1';
  const part=(i,n,slot)=>'<part id="'+i+'" subtype="normal_part"><metadata key="name" value="'+n+'"/><metadata key="matrix" value="'+matrix+'"/><metadata key="extruder" value="'+slot+'"/></part>';
  settings+='<object id="'+assembly+'"><metadata key="name" value="'+esc(a.name)+'"/><metadata key="extruder" value="'+baseSlot+'"/>'+part(b,'Base',baseSlot)+part(l,'Letras',lettersSlot)+'</object>';
  instances+='<model_instance><metadata key="object_id" value="'+assembly+'"/><metadata key="instance_id" value="0"/></model_instance>';
 }
 items+='<item objectid="'+assembly+'" transform="1 0 0 0 1 0 0 0 1 0 '+f(y)+' 0"/>';y+=a.height+4;
 }
 const model=xmlHead+'<model unit="millimeter" xml:lang="es-GT" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"'+(flash?' xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"':'')+'><metadata name="Title">Nanitek</metadata>'+ (flash?'<metadata name="BambuStudio:3mfVersion">1</metadata>':'') +'<resources>'+objs+'</resources><build>'+items+'</build></model>';
 const files={'[Content_Types].xml':strToU8(xmlHead+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>'+(flash?'<Default Extension="config" ContentType="application/xml"/>':'')+'</Types>'),'_rels/.rels':strToU8(xmlHead+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),'3D/3dmodel.model':strToU8(model)};
 if(flash)files['Metadata/model_settings.config']=strToU8(xmlHead+'<config>'+settings+'<plate><metadata key="plater_id" value="1"/>'+instances+'</plate></config>');
 return zipSync(files);
}
export function makeSTL(a){const g=a.merged,n=g.triangles.length/3,buf=new ArrayBuffer(84+n*50),d=new DataView(buf);d.setUint32(80,n,true);for(let i=0;i<n;i++){const o=84+i*50,pts=[];for(let j=0;j<3;j++){const idx=g.triangles[i*3+j]*3;pts.push(g.vertices.slice(idx,idx+3));for(let k=0;k<3;k++)d.setFloat32(o+12+j*12+k*4,pts[j][k],true)}const u=pts[1].map((v,k)=>v-pts[0][k]),v=pts[2].map((v,k)=>v-pts[0][k]);const nrm=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...nrm)||1;for(let k=0;k<3;k++)d.setFloat32(o+k*4,nrm[k]/len,true)}return new Uint8Array(buf)}
