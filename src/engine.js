import createManifold from 'manifold-3d';
import opentype from 'opentype.js';
export const defaults={margin:1.8,base:2.4,relief:.6,hole:4.5,wall:2.5,position:.6,side:'left',baseStyle:'silhouette',layout:'single',width:80,height:30,background:'#24283b',letters:'#f6c54c'};
export async function engine(fontBytes,wasmUrl){
 const m=await createManifold(wasmUrl?{locateFile:()=>wasmUrl}:{}); m.setup();
 const font=opentype.parse(fontBytes);
 return (raw,param={})=>build(m,font,raw,{...defaults,...param});
}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
function outlines(path){
 const polys=[];let p=[],last=[0,0];
 const push=(x,y)=>{const pt=[x,-y];if(!p.length||Math.hypot(pt[0]-p.at(-1)[0],pt[1]-p.at(-1)[1])>1e-7)p.push(pt);last=[x,y]};
 const finish=()=>{if(p.length>2){if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-7)p.pop();if(p.length>2)polys.push(p)}p=[]};
 for(const c of path.commands){if(c.type==='M'){finish();push(c.x,c.y)}else if(c.type==='L')push(c.x,c.y);else if(c.type==='Z')finish();else if(c.type==='Q'||c.type==='C'){
  const [x,y]=last;const dist=Math.hypot(c.x-x,c.y-y)+Math.hypot(c.x1-x,c.y1-y)+(c.type==='C'?Math.hypot(c.x2-c.x1,c.y2-c.y1):0);
  const n=Math.max(8,Math.min(80,Math.ceil(dist/1.2)));
  for(let i=1;i<=n;i++){const t=i/n,u=1-t;if(c.type==='Q')push(u*u*x+2*u*t*c.x1+t*t*c.x,u*u*y+2*u*t*c.y1+t*t*c.y);else push(u**3*x+3*u*u*t*c.x1+3*u*t*t*c.x2+t**3*c.x,u**3*y+3*u*u*t*c.y1+3*u*t*t*c.y2+t**3*c.y)}
 }}finish();return polys;
}
export function normalizeName(raw){return raw.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es').replace(/(^|[\s-])\p{L}/gu,s=>s.toLocaleUpperCase('es'))}
// A batch still uses one physical input line per keychain. A pipe selects the
// line break explicitly; otherwise the last word becomes the second line.
export function nameLines(raw,layout='single'){
 const chunks=raw.split('|').map(normalizeName);
 if(layout==='double'&&chunks.length>1){
  if(chunks.length!==2||chunks.some(c=>!c))throw Error('Usa un solo separador | entre nombre y apellido.');
  return chunks;
 }
 const name=normalizeName(chunks.join(' '));
 if(layout==='double'&&name.includes(' ')){const i=name.lastIndexOf(' ');return [name.slice(0,i),name.slice(i+1)]}
 return [name];
}
function mesh(s){if(s.status()!=='NoError'||s.isEmpty())throw Error('No se pudo generar una malla cerrada.');const g=s.getMesh(),v=[]; for(let i=0;i<g.vertProperties.length;i+=g.numProp)v.push(g.vertProperties[i],g.vertProperties[i+1],g.vertProperties[i+2]);return {vertices:v,triangles:Array.from(g.triVerts)}}
function build(m,font,raw,p){
 if(!['single','double'].includes(p.layout))throw Error('Distribución no válida.');
 const lines=nameLines(raw,p.layout),name=lines.join(' ');if(!name||name.length>48||!/[\p{L}]/u.test(name))throw Error('Introduce un nombre de 1 a 48 caracteres.');if([...name].some(c=>c!==' '&&font.charToGlyphIndex(c)===0))throw Error('La fuente no contiene todos los caracteres.');
 for(const [k,min,max] of [['margin',1.5,2.2],['base',1.6,3.6],['relief',.4,1.2],['hole',4.2,5],['wall',2.5,4],['position',-1,1],['width',30,80],['height',15,p.layout==='double'?40:30]])if(!Number.isFinite(p[k])||p[k]<min-1e-8||p[k]>max+1e-8)throw Error('Parámetro fuera del rango: '+k);
 const owned=[];const keep=x=>(owned.push(x),x);const C=m.CrossSection;
 const circle=(r,x,y)=>{const c=keep(C.circle(r,96));return keep(c.translate([x,y]))};
 const capsule=(a,b,r)=>keep(C.hull([circle(r,...a),circle(r,...b)]));
 const fill=c=>keep(new C(c.toPolygons().filter(q=>area(q)>0)));
 try{
  // Build the two rows in font coordinates, centre them horizontally and use
  // one common isotropic scale for both. Use actual glyph extents, including accents.
  const rows=lines.map(line=>{
   const shape=keep(C.nonZero(outlines(font.getPath(line,0,0,100,{kerning:true}))));
   const bounds=shape.bounds(),w=bounds.max[0]-bounds.min[0],h=bounds.max[1]-bounds.min[1];
   if(!w||!h||shape.isEmpty())throw Error('Línea sin geometría.');
   return {line,shape,bounds,w,h};
  });
  const rowWidth=Math.max(...rows.map(r=>r.w));
  let nextTop=0;
  for(const r of rows){
   r.dx=(rowWidth-r.w)/2-r.bounds.min[0];
   r.dy=nextTop-r.bounds.max[1];
   nextTop-=r.h+6; // gap before offset, in nominal font units
  }
  if(rows.length===1){rows[0].dx=0;rows[0].dy=0}
  const original=rows.length===1?rows[0].shape:keep(C.union(rows.map(r=>keep(r.shape.translate([r.dx,r.dy])))));
  // Separate glyph hulls follow each row, without adding a rectangular backing.
  const glyphHulls=[];
  if(p.baseStyle==='silhouette'){
   for(const r of rows)font.forEachGlyph(r.line,0,0,100,{kerning:true},(glyph,x,y,size)=>{
    const contours=outlines(glyph.getPath(x,y,size));
    if(contours.length){
     const g=keep(C.nonZero(contours));if(g.area()<=0)return;
     for(const part of g.decompose().map(keep)){
      const hull=keep(part.hull()), floor=part.bounds().min[1], polygons=[];
      const positive=q=>{if(Math.abs(area(q))>1e-8)polygons.push(area(q)>0?q:q.slice().reverse())};
      for(const q of part.toPolygons().filter(q=>area(q)>0)){
       positive(q);
       for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];positive([a,b,[b[0],floor],[a[0],floor]])}
      }
      const projection=keep(C.nonZero(polygons));
      const glyphPart=keep(projection.intersect(hull));
      glyphHulls.push(rows.length===1?glyphPart:keep(glyphPart.translate([r.dx,r.dy])));
     }
    }
   });
  }
  const glyphBacking=glyphHulls.length?keep(C.union(glyphHulls)):null;
  let b=original.bounds(),w=b.max[0]-b.min[0],h=b.max[1]-b.min[1];if(!w||!h)throw Error('Nombre sin geometría');
  const ringR=p.hole/2+p.wall;
  let scale=Math.min((p.height-2*p.margin)/h,(p.width-2*p.margin-ringR-p.hole/2-1)/w);
  if(scale<=0)throw Error('Dimensiones insuficientes para la argolla.');
  let text,base,bounds,ringside,ringY,ringX,bridgeCount=0;
  for(let attempt=0;attempt<12;attempt++){
   bridgeCount=0;
   text=keep(keep(original.translate([-b.min[0],-b.min[1]])).scale(scale));
   // Round silhouette; fill counters in the backing, not the raised letters.
   // Closed lower backing: project the outer glyph edges down to a shared baseline.
   // Do this before the rounded margin, preserving letter contours on the upper side.
   let backing=text;
   if(p.baseStyle==='silhouette'&&glyphBacking){backing=keep(keep(glyphBacking.translate([-b.min[0],-b.min[1]])).scale(scale));}
   if(p.baseStyle==='closed'){
    const rect=text.bounds(), floor=rect.min[1], polygons=[];
    const positive=q=>{if(Math.abs(area(q))>1e-8)polygons.push(area(q)>0?q:q.slice().reverse())};
    for(const q of text.toPolygons().filter(q=>area(q)>0)){
     positive(q);
     for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];positive([a,b,[b[0],floor],[a[0],floor]])}
    }
    // The thin shared strip closes spaces between adjacent words, and the round
    // offset adds the selected margin above and below it.
    positive([[rect.min[0],floor],[rect.max[0],floor],[rect.max[0],floor+.35],[rect.min[0],floor+.35]]);
    backing=keep(C.nonZero(polygons));
   }
   base=fill(keep(backing.offset(p.margin,'Round',2,64)));
   if(p.baseStyle==='silhouette'){
    // Smooth small notches where the neighbouring rounded halos meet.
    const expanded=keep(base.offset(1.25,'Round',2,64));
    const smoothed=keep(expanded.offset(-1.25,'Round',2,64));
    base=fill(keep(base.add(smoothed)));
   }
   // Connect each backing island to its nearest neighbour with a rounded 2.8 mm bridge.
   for(let n=0;n<80;n++){
    const parts=base.decompose().map(keep);if(parts.length<=1)break;
    const a=parts[0].toPolygons().flat();let best=Infinity,p1,p2;
    for(const other of parts.slice(1))for(const u of a)for(const v of other.toPolygons().flat()){const d=(u[0]-v[0])**2+(u[1]-v[1])**2;if(d<best){best=d;p1=u;p2=v}}
    base=fill(keep(base.add(capsule(p1,p2,1.4))));bridgeCount++;
   }
   let bb=base.bounds(),cy=(bb.min[1]+bb.max[1])/2;
   ringY=cy+p.position*Math.max(0,(bb.max[1]-bb.min[1])/2-ringR);
   ringside=p.side==='right'?1:-1;
   ringX=(ringside<0?bb.min[0]:bb.max[0])+ringside*(p.hole/2+.6);
   let attachPoint;
   if(p.baseStyle==='silhouette'){
    const xs=[];
    for(const q of base.toPolygons())for(let i=0;i<q.length;i++){
     const a=q[i],b=q[(i+1)%q.length];
     if((a[1]<=ringY&&b[1]>ringY)||(b[1]<=ringY&&a[1]>ringY))xs.push(a[0]+(b[0]-a[0])*(ringY-a[1])/(b[1]-a[1]));
    }
    if(xs.length){const edge=ringside<0?Math.min(...xs):Math.max(...xs);attachPoint=[edge,ringY];ringX=edge+ringside*(p.hole/2+.6);}
    // Move the perforation outward only as much as required to clear letters.
    for(let j=0;j<60;j++){
     if(keep(text.intersect(circle(p.hole/2+.25,ringX,ringY))).area()<.0001)break;
     ringX+=ringside*.2;
    }
   }
   let closest,score=Infinity;for(const q of base.toPolygons())for(const v of q){const d=(v[0]-ringX)**2+(v[1]-ringY)**2;if(d<score){score=d;closest=v}}
   if(attachPoint)closest=attachPoint;
   const outer=circle(ringR,ringX,ringY), inner=circle(p.hole/2,ringX,ringY);
   base=fill(keep(C.union([base,outer,capsule([ringX,ringY],closest,p.wall+.35)])));
   base=keep(base.subtract(inner));
   bounds=base.bounds();const ww=bounds.max[0]-bounds.min[0],hh=bounds.max[1]-bounds.min[1];
   if(ww<=p.width+.001&&hh<=p.height+.001)break;
   scale*=Math.min(p.width/ww,p.height/hh)*.97;
  }
  const width=bounds.max[0]-bounds.min[0],height=bounds.max[1]-bounds.min[1];
  if(width>p.width+.001||height>p.height+.001)throw Error('No cabe en las dimensiones elegidas.');
  if(base.decompose().map(keep).length!==1)throw Error('La base quedó desconectada.');
  if(base.toPolygons().filter(q=>area(q)<0).length!==1)throw Error('La base debe conservar únicamente el orificio de la argolla.');
  if(keep(text.subtract(base)).area()>.005)throw Error('La argolla o borde invade las letras.');
  const warnings=[];
  if(bridgeCount)warnings.push('Se añadieron '+bridgeCount+' puentes redondeados para conectar la base.');
  const eroded=keep(base.offset(-1.2));if(eroded.decompose().map(keep).length!==1)warnings.push('Posibles uniones estrechas: revisar la base en el laminador y hacer prueba física.');
  const thin=keep(text.offset(-.2));if(thin.decompose().map(keep).length!==text.decompose().map(keep).length||thin.area()<text.area()*.20)warnings.push('Algunas letras o acentos pueden tener trazos menores de 0.4 mm.');
  if(rows.some(r=>scale*r.h<9))warnings.push('Texto pequeño: considera un nombre abreviado.');
  if(Math.abs(p.base/.2-Math.round(p.base/.2))>.001||Math.abs(p.relief/.2-Math.round(p.relief/.2))>.001)warnings.push('Las alturas no coinciden con capas de 0.2 mm.');
  const shift=[-bounds.min[0],-bounds.min[1]];
  base=keep(base.translate(shift));text=keep(text.translate(shift));
  const baseSolid=keep(base.extrude(p.base)),lettersSolid=keep(keep(text.extrude(p.relief)).translate([0,0,p.base]));
  const merged=keep(baseSolid.add(lettersSolid));if(merged.decompose().map(keep).length!==1)throw Error('El conjunto 3D no es una sola pieza conectada.');
  return {name,lines,params:p,width,height,depth:p.base+p.relief,volume:merged.volume(),grams:merged.volume()*1.24/1000,base:mesh(baseSolid),letters:mesh(lettersSolid),merged:mesh(merged),warnings};
 }finally{for(const o of owned.reverse())o.delete()}
}
