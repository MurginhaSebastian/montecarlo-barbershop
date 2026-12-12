import type { Business, Metric, Photo, PhotoCredit, Service, ServiceCategory, ValueProp } from '../domain/barbershop';

export const business: Business = {
  name: 'Montecarlo Barbershop',
  whatsapp: '51000000000', // REEMPLAZAR: número real con código de país
  foundedYear: 2016, // REEMPLAZAR: confirmar
  address: { street: 'Av. Ejemplo 123', district: 'Miraflores', city: 'Lima' }, // REEMPLAZAR
  hours: [ // REEMPLAZAR
    { days: 'Lunes a viernes', hours: '9:00 – 21:00' },
    { days: 'Sábado', hours: '9:00 – 20:00' },
    { days: 'Domingo', hours: '10:00 – 15:00' },
  ],
  social: { // REEMPLAZAR: perfiles reales
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    tiktok: 'https://www.tiktok.com/',
  },
};

export const seo = {
  title: `${business.name} · Barbería en ${business.address.district}, ${business.address.city}`,
  description:
    `Cortes, fades, barba y afeitado con toalla caliente en ${business.address.district}, ${business.address.city}. Reserva tu cita por WhatsApp en un minuto.`,
  ogImage: 'og.jpg',
};

export const navLinks: { label: string; href: `#${string}` }[] = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Nosotros', href: '#nosotros' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'El barbero', href: '#maestro' },
  { label: 'Galería', href: '#galeria' },
  { label: 'Contacto', href: '#contacto' },
];

export const hero: { titleLines: [string, string]; byline: string; bookingLabel: string; photo: Photo } = {
  titleLines: ['Montecarlo', 'Barbershop'],
  byline: 'By: Johao Bautista',
  bookingLabel: 'Reservar por WhatsApp',
  photo: { file: 'hero.jpg', alt: 'Interior de una barbería con sillas de corte y plantas, en penumbra' },
};

export const intro: {
  eyebrow: string; title: string; body: string; collage: [Photo, Photo, Photo]; side: Photo;
} = {
  eyebrow: `Desde ${business.foundedYear}`,
  title: 'Somos Montecarlo y cortamos como si fuera para nosotros.',
  body:
    'Aquí el corte es un oficio: medimos, marcamos las líneas y rematamos con navaja. ' +
    'Te atendemos sin prisa y de uno en uno, para que salgas con el corte que pediste.',
  collage: [
    { file: 'intro-1.jpg', alt: 'Barbero pasando la máquina por la nuca con ayuda de un peine' },
    { file: 'intro-2.jpg', alt: 'Máquina de cortar pelo con sus peines guía y un cepillo' },
    { file: 'intro-3.jpg', alt: 'Barbero afeitando la barba de un cliente con navaja' },
  ],
  side: { file: 'intro-lateral.jpg', alt: 'Barbero cortando el pelo a un cliente con tijera y peine' },
};

export const metrics: Metric[] = [ // REEMPLAZAR: confirmar las cifras
  { value: 10, label: 'Años de experiencia' },
  { value: 15, label: 'Barberos en el equipo' },
  { prefix: '>', value: 20, label: 'Estilos de corte' },
  { prefix: '>', value: 450, label: 'Clientes al mes' },
];

export const servicesPresentation = {
  eyebrow: 'Carta de servicios',
  title: 'Servicios.',
  poster: { file: 'servicios-fondo.jpg', alt: '' },
};

export const serviceCategoryLabels: Record<ServiceCategory, string> = {
  'Cortes de cabello': 'Corte',
  'Servicios complementarios': 'Complementario',
};

// Precios: REEMPLAZAR todos por los reales.
export const services: Service[] = [
  {
    id: 'fade', index: '01', category: 'Cortes de cabello',
    name: 'Degradado (Fade)', price: 35,
    description: 'Transición progresiva de corto a largo en laterales y nuca, adaptable a nivel bajo, medio o alto.',
    photo: { file: 'servicio-fade.jpg', alt: 'Foto de referencia para Degradado (Fade)' },
  },
  {
    id: 'taper-fade', index: '02', category: 'Cortes de cabello',
    name: 'Taper fade', price: 35,
    description: 'Degradado suave y localizado únicamente en las patillas y la nuca para un acabado natural y limpio.',
    photo: { file: 'servicio-taper-fade.jpg', alt: 'Foto de referencia para Taper fade' },
  },
  {
    id: 'buzz-cut', index: '03', category: 'Cortes de cabello',
    name: 'Buzz cut', price: 35,
    description: 'Corte rapado uniforme a máquina en toda la cabeza, práctico y de bajo mantenimiento.',
    photo: { file: 'servicio-buzz-cut.jpg', alt: 'Foto de referencia para Buzz cut' },
  },
  {
    id: 'crew-cut', index: '04', category: 'Cortes de cabello',
    name: 'Corte militar (Crew cut)', price: 35,
    description: 'Laterales bien cortos y parte superior ligeramente más larga para un estilo clásico y ordenado.',
    photo: { file: 'servicio-crew-cut.jpg', alt: 'Foto de referencia para Corte militar (Crew cut)' },
  },
  {
    id: 'french-crop', index: '05', category: 'Cortes de cabello',
    name: 'French crop', price: 35,
    description: 'Laterales rebajados con textura en la parte superior y un flequillo corto definido al frente.',
    photo: { file: 'servicio-french-crop.jpg', alt: 'Foto de referencia para French crop' },
  },
  {
    id: 'mullet', index: '06', category: 'Cortes de cabello',
    name: 'Mullet', price: 35,
    description: 'Laterales limpios o con degradado curvo, manteniendo mayor largo y volumen en la zona de la nuca.',
    photo: { file: 'servicio-mullet.jpg', alt: 'Foto de referencia para Mullet' },
  },
  {
    id: 'mohicano', index: '07', category: 'Cortes de cabello',
    name: 'Mohicano', price: 35,
    description: 'Franja central con volumen o textura marcada y laterales rebajados o degradados en arco.',
    photo: { file: 'servicio-mohicano.jpg', alt: 'Foto de referencia para Mohicano' },
  },
  {
    id: 'tijera', index: '08', category: 'Cortes de cabello',
    name: 'Corte a tijera', price: 35,
    description: 'Trabajo artesanal enfocado en dar forma, caída natural y textura sin depender de rapados extremos.',
    photo: { file: 'servicio-tijera.jpg', alt: 'Foto de referencia para Corte a tijera' },
  },
  {
    id: 'barba', index: '09', category: 'Servicios complementarios',
    name: 'Perfilado de barba', price: 25,
    description: 'Diseño, rebaje y delimitación de contornos de barba y bigote con máquina y navaja.',
    photo: { file: 'servicio-barba.jpg', alt: 'Foto de referencia para Perfilado de barba' },
  },
  {
    id: 'ceja', index: '10', category: 'Servicios complementarios',
    name: 'Perfilado de ceja', price: 15,
    description: 'Limpieza y definición de la forma natural de las cejas con navaja o tijera.',
    photo: { file: 'servicio-ceja.jpg', alt: 'Foto de referencia para Perfilado de ceja' },
  },
];

export const values: [ValueProp, ValueProp, ValueProp] = [
  { title: 'Atención individual', photo: { file: 'valor-1.jpg', alt: 'Barbero recortando la barba de un cliente frente al espejo' } },
  { title: 'Equipo de calidad', photo: { file: 'valor-2.jpg', alt: 'Barbero cortando el pelo a un cliente sentado' } },
  { title: 'Asesoría gratuita', photo: { file: 'valor-3.jpg', alt: 'Barbero atendiendo a un cliente reflejado en el espejo' } },
];

export const master: {
  eyebrow: string; title: string; body: string; points: [string, string, string];
  quote: string; name: string; photo: Photo;
} = {
  eyebrow: 'Por qué elegirnos',
  title: 'Un maestro barbero al frente de cada silla.',
  body:
    'Cada barbero del equipo se formó con el maestro y trabaja como él: sin apuro y con detalle. ' +
    'Antes de cortar conversamos contigo, para que el resultado se parezca a lo que imaginas.',
  points: [
    'Productos profesionales y herramientas esterilizadas',
    'Asesoría de estilo antes de cada corte',
    'Masaje de cabeza y hombros al terminar',
  ],
  quote: 'Eres tan bueno como tu último corte.',
  name: 'Nombre del maestro', // REEMPLAZAR
  photo: { file: 'maestro.png', alt: 'Manos del barbero con máquina y peine trabajando la nuca de un cliente' },
};

export const gallery: { eyebrow: string; title: string; subtitle: string; photos: Photo[] } = {
  eyebrow: 'Galería',
  title: 'Nuestros trabajos y proceso.',
  subtitle: 'Cortes reales de la semana, del primer pase de máquina al último detalle con navaja.',
  photos: [
    { file: 'galeria-1.jpg', alt: 'Barbero cortando con máquina frente al espejo de la barbería' },
    { file: 'galeria-2.jpg', alt: 'Cliente con capa de rayas sentado en la silla de corte' },
    { file: 'galeria-3.jpg', alt: 'Navaja de afeitar abierta' },
    { file: 'galeria-4.jpg', alt: 'Barbero repasando el corte de un cliente con capa de rayas' },
    { file: 'galeria-5.jpg', alt: 'Reposapiés de hierro labrado de una silla de barbero' },
    { file: 'galeria-6.jpg', alt: 'Máquina recortadora de acero' },
  ],
};

// REEMPLAZAR: son fotos de referencia de Wikimedia Commons. Al poner tu foto en un archivo, borra aquí
// su entrada; las CC0 no piden atribución y no figuran. Se publican recortadas y en blanco y negro.
export const photoCredits: PhotoCredit[] = [
  { file: 'intro-1.jpg', author: 'Nenad Stojkovic', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Barber_cutting_hair_with_comb._Back_view_of_man_in_barber_shop.jpg' },
  { file: 'intro-2.jpg', author: 'Casey Fleser', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:M%C3%A1quina_de_cortar_pelo_o_cortapelos.jpg' },
  { file: 'intro-3.jpg', author: 'Nenad Stojkovic', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Attractive_hairdresser_is_shaving_male_beard_with_the_knife.jpg' },
  { file: 'maestro.png', author: 'Nenad Stojkovic', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Barber_cutting_hair_with_comb._Back_view_of_young_man_in_barber_shop.jpg' },
  { file: 'galeria-1.jpg', author: 'Nenad Stojkovic', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Young_men_with_trendy_haircut_at_barber_shop.jpg' },
  { file: 'galeria-3.jpg', author: 'Horst.Burkhardt (versión de Waldir)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Straight_Razor_(white_background).jpg' },
  { file: 'galeria-5.jpg', author: 'Winniepix', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Footplate_detail_on_a_barber%27s_chair_at_Tocino_(53276206113).jpg' },
  { file: 'galeria-6.jpg', author: 'ajay_suresh', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Hair_Clipper_-_Wahl_(51013604297).jpg' },
];
