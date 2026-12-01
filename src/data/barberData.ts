import type { Business, Metric, Photo, Service, ValueProp } from '../domain/barbershop';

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

export const hero: { eyebrow: string; titleLines: [string, string]; subtitle: string; photo: Photo } = {
  eyebrow: 'Tu barbero personal',
  titleLines: ['Montecarlo', 'Barbershop'],
  subtitle: `Cortes, barba y afeitado clásico en ${business.address.district}, ${business.address.city}.`,
  photo: { file: 'hero.jpg', alt: 'Barbero perfilando el corte de un cliente en su silla' },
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
    { file: 'intro-1.jpg', alt: 'Tijera y peine sobre el mostrador de la barbería' },
    { file: 'intro-2.jpg', alt: 'Cliente con el cabello recién cortado frente al espejo' },
    { file: 'intro-3.jpg', alt: 'Navaja y brocha de afeitar sobre una toalla' },
  ],
  side: { file: 'intro-lateral.jpg', alt: 'Interior de la barbería con las sillas de corte' },
};

export const metrics: Metric[] = [ // REEMPLAZAR: confirmar las cifras
  { value: 10, label: 'Años de experiencia' },
  { value: 15, label: 'Barberos en el equipo' },
  { prefix: '>', value: 20, label: 'Estilos de corte' },
  { prefix: '>', value: 450, label: 'Clientes al mes' },
];

// Precios: REEMPLAZAR todos por los reales.
export const services: Service[] = [
  { id: 'corte-clasico', name: 'Corte clásico / Fade', price: 35, icon: 'scissors',
    description: 'Corte a tijera o máquina, con degradado a tu medida.' },
  { id: 'arreglo-barba', name: 'Arreglo de barba', price: 25, icon: 'beard',
    description: 'Perfilado y recorte de barba con navaja.' },
  { id: 'afeitado-toalla', name: 'Afeitado con toalla caliente', price: 30, icon: 'towel',
    description: 'Afeitado a navaja con toallas calientes y espuma.' },
  { id: 'diseno-bigote', name: 'Diseño de bigote', price: 15, icon: 'mustache',
    description: 'Recorte y forma del bigote según tu rostro.' },
  { id: 'limpieza-facial', name: 'Limpieza facial', price: 40, icon: 'face',
    description: 'Limpieza profunda de la piel con vapor y mascarilla.' },
  { id: 'lavado-capilar', name: 'Lavado capilar', price: 15, icon: 'wash',
    description: 'Lavado con masaje en el cuero cabelludo.' },
  { id: 'corte-infantil', name: 'Corte infantil', price: 25, icon: 'kid',
    description: 'Corte para niños con paciencia y mano ligera.' },
  { id: 'combo-completo', name: 'Combo completo', price: 70, icon: 'combo',
    description: 'Corte, barba y toalla caliente en una sola cita.' },
];

export const values: [ValueProp, ValueProp, ValueProp] = [
  { title: 'Atención individual', photo: { file: 'valor-1.jpg', alt: 'Barbero atendiendo a un solo cliente' } },
  { title: 'Equipo de calidad', photo: { file: 'valor-2.jpg', alt: 'Barberos del equipo trabajando en sus sillas' } },
  { title: 'Asesoría gratuita', photo: { file: 'valor-3.jpg', alt: 'Barbero conversando con un cliente sobre su corte' } },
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
  photo: { file: 'maestro.png', alt: 'Retrato del maestro barbero' },
};

export const gallery: { eyebrow: string; title: string; subtitle: string; photos: Photo[] } = {
  eyebrow: 'Galería',
  title: 'Nuestros trabajos y proceso.',
  subtitle: 'Cortes reales de la semana, del primer pase de máquina al último detalle con navaja.',
  photos: [
    { file: 'galeria-1.jpg', alt: 'Degradado bajo con la línea de contorno marcada' },
    { file: 'galeria-2.jpg', alt: 'Corte clásico con raya al costado' },
    { file: 'galeria-3.jpg', alt: 'Barba perfilada con navaja' },
    { file: 'galeria-4.jpg', alt: 'Fade medio con textura arriba' },
    { file: 'galeria-5.jpg', alt: 'Barbero pasando la máquina por la nuca' },
    { file: 'galeria-6.jpg', alt: 'Afeitado con toalla caliente sobre el rostro' },
  ],
};
