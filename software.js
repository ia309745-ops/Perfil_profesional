/* ============================================
   DOMINIO DE SOFTWARE — datos de la gráfica
   --------------------------------------------
   Basado en el CV:
     Avanzado   = 85 a 100 %
     Intermedio = 60 a 84 %
   Para cambiar un valor, edita "nivel" (0 a 100).
   "grupo" debe ser uno de los filtros de abajo.
   ============================================ */

window.SOFTWARE_GRUPOS = [
  { id: 'todos', nombre: 'Todos' },
  { id: 'sig', nombre: 'SIG y análisis espacial' },
  { id: 'foto', nombre: 'Fotogrametría y diseño' },
  { id: 'web', nombre: 'Desarrollo web' },
  { id: 'datos', nombre: 'Ofimática y datos' },
];

window.SOFTWARE = [
  { nombre: 'QGIS',              grupo: 'sig',   nivel: 95 },
  { nombre: 'ArcGIS',            grupo: 'sig',   nivel: 75 },
  { nombre: 'GeoDa',             grupo: 'sig',   nivel: 70 },
  { nombre: 'Agisoft Metashape', grupo: 'foto',  nivel: 90 },
  { nombre: 'ProCreate',         grupo: 'foto',  nivel: 88 },
  { nombre: 'Composite Editor',  grupo: 'foto',  nivel: 85 },
  { nombre: 'HTML5',             grupo: 'web',   nivel: 75 },
  { nombre: 'CSS3',              grupo: 'web',   nivel: 75 },
  { nombre: 'JavaScript',        grupo: 'web',   nivel: 70 },
  { nombre: 'Excel',             grupo: 'datos', nivel: 90 },
  { nombre: 'Word',              grupo: 'datos', nivel: 90 },
];
