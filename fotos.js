/* ============================================
   GALERÍA AÉREA — tus fotos de dron
   --------------------------------------------
   Cada foto tiene dos versiones con el MISMO nombre:
     • img/dron/        → tamaño completo (se abre en el visor)
     • img/dron/mini/   → miniatura de 720 px (lado largo) para el flujo continuo
   Para agregar una foto, guarda ambas versiones y agrega una línea:
       { archivo: 'nombre.jpg', lugar: 'Lugar · Estado', forma: 'h' },
   forma: 'h' = horizontal (4:3) · 'v' = vertical (3:4)
   El flujo de la derecha (computadora) y la tira (celular) se arman solos.
   ============================================ */

window.FOTOS_DRON = [
  { archivo: '01-tijuana.jpg',                lugar: 'Playas de Tijuana · Baja California',  forma: 'h' },
  { archivo: '02-champoton.jpg',              lugar: 'Champotón · Campeche',                 forma: 'h' },
  { archivo: '03-chenku.jpg',                 lugar: 'Ex hacienda Chenkú · Mérida, Yucatán', forma: 'v' },
  { archivo: '05-cancha-cenital.jpg',         lugar: 'Unidad deportiva · vista cenital',     forma: 'h' },
  { archivo: '04-cascadas.jpg',               lugar: 'Cascadas en el bosque',                forma: 'v' },
  { archivo: '06-unidad-deportiva-playa.jpg', lugar: 'Playa del Carmen · Quintana Roo',      forma: 'h' },
  { archivo: '07-muelle-playa.jpg',           lugar: 'Muelle · Playa del Carmen, Q. Roo',    forma: 'h' },
  { archivo: '08-litoral-playa.jpg',          lugar: 'Litoral · Playa del Carmen, Q. Roo',   forma: 'h' },
  { archivo: '09-xochimilco.jpg',             lugar: 'Chinampas de Xochimilco · CDMX',       forma: 'h' },
  { archivo: '10-chapultepec.jpg',            lugar: 'Castillo de Chapultepec · CDMX',       forma: 'h' },
];
