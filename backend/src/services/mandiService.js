// Purpose: Provides mandi (agricultural market) prices with clear source, date, unit, and simulated data labels.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findDistrict } from './weatherService.js';
import { logInfo } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mockMandiPrices = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../data/mockMandiPrices.json'), 'utf8')
);

const CROP_ALIASES = {
  tomato: ['tomato', 'tamatar', 'tamata', 'టమాటా', 'టమోటా', 'टमाटर'],
  rice: ['rice', 'paddy', 'dhan', 'vari', 'వరి', 'धान', 'चावल'],
  cotton: ['cotton', 'kapas', 'patti', 'పత్తి', 'कपास'],
  pulses: ['pulses', 'pulse', 'red gram', 'tur', 'arhar', 'green gram', 'moong', 'chana', 'kandi', 'pesara', 'పప్పు', 'కంది', 'పెసర', 'दलहन', 'अरहर', 'तूर', 'मूंग', 'चना'],
};

/**
 * Normalizes a crop name in English, Telugu, Hindi, or transliteration to a canonical key.
 * @param {string} cropInput - Raw crop name.
 * @returns {string|null} Canonical crop key or null.
 */
export function normalizeCropName(cropInput) {
  if (!cropInput || typeof cropInput !== 'string') return null;
  const text = cropInput.trim().toLowerCase();
  for (const [canonical, aliases] of Object.entries(CROP_ALIASES)) {
    if (aliases.some((alias) => text.includes(alias.toLowerCase()))) {
      return canonical;
    }
  }
  return null;
}

/**
 * Looks up mandi prices for a crop and optional district.
 * When live Agmarknet/e-NAM API keys are absent or DEMO_MODE=true, returns clearly labelled simulated data.
 * @param {string} cropInput - Crop name.
 * @param {string} [districtInput] - Optional district name.
 * @returns {Promise<object>} Mandi price payload with source, date, unit, and isSimulated.
 */
export async function getMandiPrices(cropInput, districtInput = '') {
  const canonicalCrop = normalizeCropName(cropInput);
  if (!canonicalCrop) {
    return {
      found: false,
      message: 'Supported crops for mandi lookup are Tomato, Rice (Paddy), Cotton, and Pulses.',
    };
  }

  const matchedDistrict = districtInput ? findDistrict(districtInput) : null;
  const cropRows = mockMandiPrices.filter((row) => row.crop === canonicalCrop);

  let selected = null;
  let exactDistrictMatch = false;

  if (matchedDistrict) {
    const inDistrict = cropRows.find((row) => row.districtId === matchedDistrict.id);
    if (inDistrict) {
      selected = inDistrict;
      exactDistrictMatch = true;
    }
  }

  if (!selected) {
    selected = cropRows[0];
  }

  logInfo('mandiService', `Serving simulated mandi prices for ${canonicalCrop}`, {
    district: matchedDistrict?.id || 'nearest_reference',
    exactDistrictMatch,
  });

  return {
    found: true,
    mandi: {
      crop: selected.crop,
      cropLabels: selected.cropLabels,
      requestedDistrict: matchedDistrict ? matchedDistrict.name : null,
      exactDistrictMatch,
      marketName: selected.marketName,
      minPrice: selected.minPrice,
      maxPrice: selected.maxPrice,
      modalPrice: selected.modalPrice,
      unit: selected.unit,
      priceDate: selected.priceDate,
      source: 'DEMO DATA, SIMULATED (Agmarknet / e-NAM reference pattern)',
      timestamp: new Date().toISOString(),
      isSimulated: true,
      dataType: 'SIMULATED (DEMO)',
    },
  };
}
