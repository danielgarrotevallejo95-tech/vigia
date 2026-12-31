'use strict';
const VigiaMapa=(()=>{
 // Ventana del mapa, en las mismas unidades que scripts/atlas.py.
 const W=338,H=162;
 const centros={MT:[14.42,35.9],NC:[165.6,-21.3],TW:[120.96,23.7],IN:[79,22],NZ:[172,-41],BG:[25.2,42.7],FI:[26,64],NO:[14.2,64.5],CH:[8.23,46.8],SG:[103.82,1.35],BE:[4.66,50.64],PL:[19.1,52],DE:[10.45,51.17],CZ:[15.4,49.8],SK:[19.5,48.7],LT:[23.9,55.2],ES:[-3.66,40.31],PT:[-8.1,39.6],FR:[2.46,46.46],IT:[12.57,42.82],NL:[5.5,52.4],IE:[-8,53.35],GB:[-2.56,54.46],US:[-99,38.5],CA:[-111,56],BR:[-51,-12.5],JP:[138.14,36.29],KR:[127.6,36.1],ZA:[24,-29.4],AU:[134.9,-25],CL:[-71.53,-35.28],UY:[-56,-33]};
 // Oeste, sur, este, norte. En países con territorios dispersos se encuadra el núcleo geográfico.
 const zonas={
  MT:[14.05,35.75,14.65,36.1],NC:[163.5,-23,169.1,-19.2],TW:[119.8,21.8,122.1,25.4],IN:[67,6,98,36],NZ:[165,-48,179,-33],BG:[22.3,41.1,28.7,44.3],FI:[19,59,32,70.2],NO:[4,57.8,31.2,71.5],CH:[5.9,45.8,10.6,47.9],SG:[103.58,1.12,104.1,1.5],BE:[2.5,49.45,6.45,51.58],PL:[14,49,24.3,55],DE:[5.8,47,15.2,55.2],CZ:[12,48.5,19,51.2],SK:[16.7,47.7,22.7,49.7],LT:[20.8,53.8,26.9,56.5],
  'Europa':[-17,34,37,63.8],'América del Norte':[-168,7,-27,83.5],'América del Sur':[-83,-56,-34,13],
  'África':[-18,-35,53,37.5],'Asia':[27,-11,168,75],'Oceanía':[110,-48,180,4],
  ES:[-18.2,27.5,4.5,44],PT:[-10,36.7,-6,42.4],FR:[-5.3,41.2,9.7,51.2],
  IT:[6.5,36.4,18.7,47.2],NL:[3.2,50.7,7.3,53.7],IE:[-10.6,51.4,-5.9,55.5],
  GB:[-8.8,49.8,2,61],US:[-125,24,-66,50],CA:[-141,41,-52,83.4],BR:[-74,-34,-34,5.3],
  JP:[128,30,146,46],KR:[126,33,130,38.7],ZA:[16,-35,33,-22],AU:[113,-44,154,-10],
  CL:[-76,-56,-66,-17],UY:[-59,-35,-53,-30]
 };
 function proyectar(lon,lat){return [lon*(1-.18*(lat/85)**2)+164,(85-lat)*1.13]}
 function encuadre(z){
  const bb=zonas[z];
  if(!bb)return {x:W/2,y:H/2,s:1};
  const [o,s,e,n]=bb;
  const bordes=[s,n,Math.max(s,Math.min(0,n))];
  const xs=bordes.flatMap(lat=>[proyectar(o,lat)[0],proyectar(e,lat)[0]]);
  const min=Math.min(...xs),max=Math.max(...xs);
  return {x:(min+max)/2,y:proyectar(0,(n+s)/2)[1],s:Math.min(W*.87/(max-min),H*.84/((n-s)*1.13))};
 }
 function posicion(key,cam){
  const [x,y]=proyectar(...centros[key]);
  return [50+100*(x-cam.x)*cam.s/W,50+100*(y-cam.y)*cam.s/H];
 }
 function recorrido(a,b){
  const dist=Math.hypot((b.x-a.x)/W,(b.y-a.y)/H);
  // Al cambiar de un país a otro lejano se retrocede antes de acercarse.
  const puente=Math.max(1,Math.min(a.s,b.s,.62/(dist||.001)));
  const bajar=Math.log(a.s/puente),subir=Math.log(b.s/puente);
  const completo=bajar+subir;
  const ms=Math.round(Math.min(1150,600+completo*95+dist*240));
  return {ms,valor(p){
   if(p<=0)return a;if(p>=1)return b;
   const t=p*p*(3-2*p);
   // La anchura visible evoluciona con el recorrido para anclar el territorio bajo el zoom.
   let s,v;
   if(puente<Math.min(a.s,b.s)){
    const giro=bajar/completo;
    const fase=t<giro?1-t/giro:(t-giro)/(1-giro);
    s=puente*Math.exp((t<giro?bajar:subir)*fase*fase);
    const inicio=Math.max(0,giro-1/3),fin=Math.min(1,giro+1/3);
    const m=Math.max(0,Math.min(1,(t-inicio)/(fin-inicio)));
    v=m*m*(3-2*m);
   }else{
    s=a.s*Math.pow(b.s/a.s,t);
    v=a.s<=b.s?1-(1-t)*a.s/s:t*b.s/s;
   }
   return {x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v,s};
  }};
 }
 function preparar(datos){
  const paths=new Map([['',new Path2D()]]);
  const unit=new DOMMatrix().scale(.01);
  function incorporar(id,p){if(!paths.has(id))paths.set(id,new Path2D());paths.get(id).addPath(p,unit)}
  for(const [region,key,line] of datos){
   const path=new Path2D(line);
   incorporar('',path);incorporar(region,path);if(key)incorporar(key,path);
  }
  return paths;
 }
 function patron(ctx,color){
  const tile=document.createElement('canvas');tile.width=tile.height=16;
  const c=tile.getContext('2d');c.beginPath();c.arc(8,8,4.65,0,Math.PI*2);c.fillStyle=color;c.fill();
  return ctx.createPattern(tile,'repeat');
 }
 function visor(canvas,atlas){
  const ctx=canvas.getContext('2d');
  if(!ctx||!window.Path2D||!window.DOMMatrix||!Path2D.prototype.addPath)return null;
  const paths=preparar(atlas);
  const hielo=patron(ctx,'#e1efff'),sol=patron(ctx,'#ffc091');
  if(!hielo?.setTransform)return null;
  const mov=matchMedia('(prefers-reduced-motion: reduce)');
  let cam=encuadre(''),ultimo='',raf=0,grupo='',partida='',enCurso=false;
  function pintar(v,z,anterior,t){
   cam=v;
   const k=canvas.width/W;
   ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.setTransform(k*v.s,0,0,k*v.s,k*(W/2-v.x*v.s),k*(H/2-v.y*v.s));
   const tr=new DOMMatrix().translate(v.x-W/(2*v.s),v.y-H/(2*v.s)).scale(2.16/(16*v.s));
   hielo.setTransform(tr);sol.setTransform(tr);
   const foco=(anterior?1-t:0)+(z?t:0);
   ctx.globalAlpha=1-.73*foco;
   ctx.fillStyle=hielo;ctx.fill(paths.get(''));
   function resaltar(id,p){
    if(!id||!paths.has(id)||p<=0)return;
    const pais=!!centros[id],path=paths.get(id);
    ctx.globalAlpha=p;ctx.fillStyle=pais?sol:hielo;
    ctx.fill(path);
    if(pais){
     ctx.globalAlpha=.13*p;ctx.fillStyle='#ffae69';ctx.fill(path);
     ctx.globalAlpha=.9*p;ctx.strokeStyle='#ffcfaa';ctx.lineWidth=.52/v.s;ctx.lineJoin='round';ctx.stroke(path);
    }
   }
   if(anterior===z)resaltar(z,1);
   else{resaltar(anterior,1-t);resaltar(z,t)}
   ctx.globalAlpha=1;
  }
  function tamano(){
   const w=canvas.getBoundingClientRect().width;
   const k=Math.max(2,Math.min(5,Math.ceil(w*(window.devicePixelRatio||1)/W)));
   if(canvas.width!==W*k){canvas.width=W*k;canvas.height=H*k}
  }
  function ir(z,hecho){
   const destino=encuadre(z),desde=cam;
   const animar=ultimo!==z&&!mov.matches;
   if(raf)cancelAnimationFrame(raf);
   tamano();
   partida=grupo;ultimo=grupo=z;
   function acabar(){
    enCurso=false;raf=0;pintar(destino,z,z,1);
    canvas.parentElement.classList.remove('en-vuelo');hecho(destino);
   }
   if(!animar){acabar();return}
   const via=recorrido(desde,destino);
   enCurso=true;canvas.parentElement.classList.add('en-vuelo');
   let inicio;
   function paso(now){
    if(!canvas.isConnected)return;
    if(inicio===undefined)inicio=now;
    const t=Math.min(1,(now-inicio)/via.ms);
    if(t>=1||mov.matches){acabar();return}
    pintar(via.valor(t),z,partida,t*t*(3-2*t));raf=requestAnimationFrame(paso);
   }
   raf=requestAnimationFrame(paso);
  }
  return {ir,ajustar(){tamano();if(!enCurso)pintar(cam,grupo,grupo,1)}};
 }
 return {centros,zonas,encuadre,posicion,recorrido,visor};
})();
if(typeof module!=='undefined')module.exports=VigiaMapa;
