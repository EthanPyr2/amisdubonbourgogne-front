import { WineColor } from '../model/wine.model';

export function formatVolume(volumeCl: number): string {
  return `${volumeCl.toLocaleString('fr-BE', { maximumFractionDigits: 1 })} cl`;
}

export function formatPrice(price: number): string {
  return price.toLocaleString('fr-BE', { style: 'currency', currency: 'EUR' });
}

export const COLOR_LABELS: Record<WineColor, string> = {
  ROUGE: 'Vin rouge',
  BLANC: 'Vin blanc',
  ROSE: 'Vin rosé',
  EFFERVESCENT: 'Effervescent',
  LIQUOREUX: 'Moelleux & liquoreux',
  AUTRE: 'Autre',
};

export const CAPSULE_COLORS: Record<WineColor, string> = {
  ROUGE: '#7b1221',
  BLANC: '#c9a227',
  ROSE: '#d98c9a',
  EFFERVESCENT: '#d4b24c',
  LIQUOREUX: '#b8860b',
  AUTRE: '#6b6b6b',
};
