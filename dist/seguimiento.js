'use strict';
const VigiaSeguimiento=(()=>{
 const tipos={contacto:'Contacto',identidad:'Identificación',credenciales:'Credenciales',financiero:'Datos financieros',salud:'Salud',viajes:'Viajes',vehiculos:'Matrículas',documentos:'Documentos',laboral:'Personal laboral',contratos:'Contratos',compras:'Compras',corporativo:'Información interna',codigo:'Código fuente',personal:'Datos personales',comunicaciones:'Llamadas y SMS'};
 const etiquetas={confirmado:'Acceso confirmado',posible:'Posible exposición',descartado:'Sin indicios según la fuente',indeterminado:'Datos sin precisar'};
 const niveles=['Por determinar','Media','Alta','Crítica'];
 const criterio='Vigía estima la gravedad según la información publicada. Es crítica si se interrumpe la atención clínica o si coinciden datos sensibles confirmados y al menos un millón de personas, usuarios, cuentas o contratos afectados. Es alta si se cumple uno de esos dos últimos criterios, hay una interrupción extensa o puede haberse expuesto el CVV. Es media ante otro acceso confirmado o una interrupción limitada. En los demás casos queda por determinar. Los avisos, archivos y bytes no se convierten en personas.';
 const relevantes=s=>s.datos.filter(t=>['confirmado','posible'].includes(t.tipo));
 const alcance=s=>relevantes(s).some(t=>t.tipo==='confirmado')?'confirmado':relevantes(s).length?'posible':s.servicio?.nivel?'operativo':'indeterminado';
 function nivel(c){
  const s=c.seguimiento,op=s.servicio?.nivel||0;
  const sensibles=s.datos.some(t=>t.tipo==='confirmado'&&t.categorias.some(k=>['identidad','credenciales','financiero','salud','laboral','codigo'].includes(k)));
  const cvv=s.datos.some(t=>t.tipo==='posible'&&/\bCVV\b/.test(t.texto));
  const n=op===3||sensibles&&s.escala?3:op>=2||sensibles||s.escala||cvv?2:op||alcance(s)==='confirmado'?1:0;
  const porque=[op?['','Interrupción limitada','Interrupción amplia','Atención clínica interrumpida'][op]:'',sensibles?'Datos sensibles confirmados':'',s.escala?'Al menos un millón de personas, usuarios, cuentas o contratos afectados':'',cvv?'Posible exposición del CVV':''].filter(Boolean).join(' · ');
  return {n,nombre:niveles[n],motivo:porque||(n?'Acceso confirmado sin otros agravantes documentados.':'Falta información para valorar las consecuencias.')} 
 }
 const exposicion={confirmado:'Acceso confirmado',posible:'Posible exposición',operativo:'Solo interrupción',indeterminado:'Sin precisar'};
 function coincide(c,f){
  const s=c.seguimiento;
  const porDato=f.datos&&['confirmado','posible'].includes(f.exposicion);
  return (!f.gravedad||nivel(c).nombre===f.gravedad)&&(!f.estado||s.estado.fase===f.estado)&&(!f.exposicion||porDato||alcance(s)===f.exposicion)&&(!f.datos||relevantes(s).some(t=>t.categorias.includes(f.datos)&&(!f.exposicion||t.tipo===f.exposicion)));
 }
 return {tipos,niveles,criterio,etiquetas,exposicion,alcance,nivel,coincide,relevantes};
})();
if(typeof module!=='undefined')module.exports=VigiaSeguimiento;
