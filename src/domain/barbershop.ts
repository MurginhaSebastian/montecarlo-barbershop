export type ServiceIcon = 'scissors' | 'beard' | 'towel' | 'mustache' | 'face' | 'wash' | 'kid' | 'combo';
export interface Photo { file: string; alt: string }
/** Atribución que exige la licencia de una foto ajena (CC BY / BY-SA). */
export interface PhotoCredit { file: string; author: string; license: string; licenseUrl: string; source: string }
export interface Service { id: string; name: string; description: string; price: number; icon: ServiceIcon }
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
