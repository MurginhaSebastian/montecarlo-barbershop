export interface Photo { file: string; alt: string }
/** Atribución que exige la licencia de una foto ajena (CC BY / BY-SA). */
export interface PhotoCredit { file: string; author: string; license: string; licenseUrl: string; source: string }
export type ServiceCategory = 'Cortes de cabello' | 'Servicios complementarios';
export interface Service {
  id: string;
  index: string;
  category: ServiceCategory;
  name: string;
  description: string;
  price: number;
  photo: Photo;
}
export interface Metric { value: number; prefix?: '>'; label: string }
export interface ValueProp { title: string; photo: Photo }
export interface OpeningHours { days: string; hours: string }
export interface Address { street: string; district: string; city: string }
export interface Business {
  name: string;
  whatsapp: string;
  foundedYear: number;
  address: Address;
  hours: OpeningHours[];
  social: { instagram: string; facebook: string; tiktok: string };
}
