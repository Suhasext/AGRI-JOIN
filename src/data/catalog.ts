import type { Lang, WageUnit } from './types';

export interface Labelled {
  id: string;
  en: string;
  kn: string;
}

export const label = (item: Labelled | undefined, lang: Lang): string => (item ? item[lang] : '');

/** Work categories from PRD FR-03, plus three common extra skills for labourer profiles. */
export const WORK_CATEGORIES: Labelled[] = [
  { id: 'land_prep', en: 'Land preparation', kn: 'ಭೂಮಿ ಸಿದ್ಧತೆ' },
  { id: 'sowing', en: 'Sowing', kn: 'ಬಿತ್ತನೆ' },
  { id: 'transplanting', en: 'Transplanting', kn: 'ನಾಟಿ' },
  { id: 'weeding', en: 'Weeding', kn: 'ಕಳೆ ತೆಗೆಯುವುದು' },
  { id: 'spraying', en: 'Spraying', kn: 'ಔಷಧಿ ಸಿಂಪಡಣೆ' },
  { id: 'harvesting', en: 'Harvesting', kn: 'ಕೊಯ್ಲು' },
  { id: 'post_harvest', en: 'Post-harvest work', kn: 'ಕೊಯ್ಲಿನ ನಂತರದ ಕೆಲಸ' },
];

export const EXTRA_SKILLS: Labelled[] = [
  { id: 'irrigation', en: 'Irrigation', kn: 'ನೀರಾವರಿ' },
  { id: 'tractor', en: 'Tractor operation', kn: 'ಟ್ರ್ಯಾಕ್ಟರ್ ಚಾಲನೆ' },
  { id: 'general', en: 'General labour', kn: 'ಸಾಮಾನ್ಯ ಕೂಲಿ ಕೆಲಸ' },
];

export const SKILLS: Labelled[] = [...WORK_CATEGORIES, ...EXTRA_SKILLS];

/** Figma crop list plus ragi, coconut and arecanut, which are major crops in Tumakuru district. */
export const CROPS: Labelled[] = [
  { id: 'ragi', en: 'Ragi', kn: 'ರಾಗಿ' },
  { id: 'rice', en: 'Rice', kn: 'ಭತ್ತ' },
  { id: 'maize', en: 'Maize', kn: 'ಮೆಕ್ಕೆಜೋಳ' },
  { id: 'groundnut', en: 'Groundnut', kn: 'ಶೇಂಗಾ' },
  { id: 'coconut', en: 'Coconut', kn: 'ತೆಂಗು' },
  { id: 'arecanut', en: 'Arecanut', kn: 'ಅಡಿಕೆ' },
  { id: 'pulses', en: 'Pulses', kn: 'ಬೇಳೆಕಾಳು' },
  { id: 'vegetables', en: 'Vegetables', kn: 'ತರಕಾರಿ' },
  { id: 'fruits', en: 'Fruits', kn: 'ಹಣ್ಣುಗಳು' },
  { id: 'sugarcane', en: 'Sugarcane', kn: 'ಕಬ್ಬು' },
  { id: 'cotton', en: 'Cotton', kn: 'ಹತ್ತಿ' },
  { id: 'wheat', en: 'Wheat', kn: 'ಗೋಧಿ' },
  { id: 'soybean', en: 'Soybean', kn: 'ಸೋಯಾಬೀನ್' },
];

export const STATES: Labelled[] = [
  { id: 'KA', en: 'Karnataka', kn: 'ಕರ್ನಾಟಕ' },
  { id: 'MH', en: 'Maharashtra', kn: 'ಮಹಾರಾಷ್ಟ್ರ' },
  { id: 'AP', en: 'Andhra Pradesh', kn: 'ಆಂಧ್ರ ಪ್ರದೇಶ' },
  { id: 'TG', en: 'Telangana', kn: 'ತೆಲಂಗಾಣ' },
  { id: 'TN', en: 'Tamil Nadu', kn: 'ತಮಿಳುನಾಡು' },
  { id: 'KL', en: 'Kerala', kn: 'ಕೇರಳ' },
  { id: 'GA', en: 'Goa', kn: 'ಗೋವಾ' },
  { id: 'GJ', en: 'Gujarat', kn: 'ಗುಜರಾತ್' },
  { id: 'PB', en: 'Punjab', kn: 'ಪಂಜಾಬ್' },
  { id: 'HR', en: 'Haryana', kn: 'ಹರಿಯಾಣ' },
  { id: 'UP', en: 'Uttar Pradesh', kn: 'ಉತ್ತರ ಪ್ರದೇಶ' },
];

export interface Place extends Labelled {
  district: Labelled;
  lat: number;
  lng: number;
}

const TUMAKURU: Labelled = { id: 'tumakuru', en: 'Tumakuru', kn: 'ತುಮಕೂರು' };

/**
 * Pilot-area places in Tumakuru district. Coordinates are approximate town centres
 * entered by hand for the prototype; replace them with surveyed pilot villages before launch.
 */
export const PLACES: Place[] = [
  { id: 'tumakuru', en: 'Tumakuru', kn: 'ತುಮಕೂರು', district: TUMAKURU, lat: 13.3409, lng: 77.101 },
  { id: 'kyathasandra', en: 'Kyathasandra', kn: 'ಕ್ಯಾತಸಂದ್ರ', district: TUMAKURU, lat: 13.318, lng: 77.142 },
  { id: 'oorukere', en: 'Oorukere', kn: 'ಊರುಕೆರೆ', district: TUMAKURU, lat: 13.378, lng: 77.06 },
  { id: 'bellavi', en: 'Bellavi', kn: 'ಬೆಳ್ಳಾವಿ', district: TUMAKURU, lat: 13.456, lng: 77.19 },
  { id: 'urdigere', en: 'Urdigere', kn: 'ಊರ್ಡಿಗೆರೆ', district: TUMAKURU, lat: 13.392, lng: 77.255 },
  { id: 'gubbi', en: 'Gubbi', kn: 'ಗುಬ್ಬಿ', district: TUMAKURU, lat: 13.3123, lng: 76.941 },
  { id: 'hebbur', en: 'Hebbur', kn: 'ಹೆಬ್ಬೂರು', district: TUMAKURU, lat: 13.105, lng: 77.035 },
  { id: 'koratagere', en: 'Koratagere', kn: 'ಕೊರಟಗೆರೆ', district: TUMAKURU, lat: 13.522, lng: 77.235 },
  { id: 'nittur', en: 'Nittur', kn: 'ನಿಟ್ಟೂರು', district: TUMAKURU, lat: 13.33, lng: 76.83 },
  { id: 'kunigal', en: 'Kunigal', kn: 'ಕುಣಿಗಲ್', district: TUMAKURU, lat: 13.0233, lng: 77.0283 },
  { id: 'sira', en: 'Sira', kn: 'ಶಿರಾ', district: TUMAKURU, lat: 13.7449, lng: 76.9041 },
  { id: 'tiptur', en: 'Tiptur', kn: 'ತಿಪಟೂರು', district: TUMAKURU, lat: 13.2563, lng: 76.4777 },
];

export const WAGE_UNITS: WageUnit[] = ['day', 'acre', 'hour'];

export const findPlace = (id?: string) => PLACES.find((p) => p.id === id);
export const findCrop = (id?: string | null) => CROPS.find((c) => c.id === id);
export const findCategory = (id?: string) => SKILLS.find((c) => c.id === id);
export const findState = (id?: string) => STATES.find((s) => s.id === id);

/** Search radius from PRD FR-04. */
export const DEFAULT_RADIUS_KM = 15;
