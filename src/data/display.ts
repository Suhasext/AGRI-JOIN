import type { Job, Lang, PlaceSelection, WageUnit } from './types';
import { findCategory, findCrop, findPlace, label } from './catalog';
import { translate } from '../i18n';
import { formatNumber } from './time';

/** "Ragi harvesting" / "ರಾಗಿ ಕೊಯ್ಲು"; falls back to the work type alone for non-crop work. */
export function jobTitle(job: Pick<Job, 'crop' | 'category'>, lang: Lang): string {
  const category = label(findCategory(job.category), lang);
  const crop = job.crop ? label(findCrop(job.crop), lang) : '';
  if (!crop) return category;
  return lang === 'en' ? `${crop} ${category.toLowerCase()}` : `${crop} ${category}`;
}

export function placeName(sel: PlaceSelection | null | undefined, lang: Lang): string {
  if (!sel) return '';
  if (sel.source === 'list') return label(findPlace(sel.placeId), lang);
  return sel.label || translate(lang, 'location.current');
}

export function districtName(sel: PlaceSelection | null | undefined, lang: Lang): string {
  if (!sel) return '';
  const place = findPlace(sel.placeId);
  return place ? label(place.district, lang) : sel.district;
}

export function wageText(wage: number, unit: WageUnit, lang: Lang) {
  return { amount: `₹${formatNumber(wage, lang)}`, unit: `/${translate(lang, `unit.${unit}`)}` };
}

export const workersText = (n: number, lang: Lang) =>
  n === 1 ? translate(lang, 'job.workersOne') : translate(lang, 'job.workers', { n });
