'use strict';
// Cada cifra se interpreta dentro de un incidente y se vincula a su evidencia.
const VigiaImpacto=(()=>{
  const nf=new Intl.NumberFormat('es-ES',{useGrouping:'always',maximumFractionDigits:3});
  const prefijos={'≈':'Aproximadamente','>':'Más de','≤':'Hasta'};
  function principal(datos,id){
    return datos.impacto.find(x=>x.incidente===id&&!x.secundaria);
  }
  function volumen(v,corto=true){
    if(!v)return 'Sin cifra publicada';
    const grande=corto&&v.cantidad>=1e6;
    const cifra=nf.format(grande?v.cantidad/1e6:v.cantidad)+(grande?' M':'');
    const mod=v.signo?(corto?v.signo:prefijos[v.signo])+' ':'';
    return mod+cifra+' '+v.unidad;
  }
  function evidencia(datos,id,ref){
    return datos.evidencias.find(x=>x.incidente===id&&x.id===ref);
  }
  return {principal,volumen,evidencia};
})();
if(typeof module!=='undefined')module.exports=VigiaImpacto;
