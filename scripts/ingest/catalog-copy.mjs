const VENDOR_OVERRIDES = new Map([
  ['OBF-0018787774328', "Dr. Bronner's"],
  ['OBF-3337875583626', 'La Roche-Posay'],
  ['OBF-3600524059156', "L'Oréal Paris"],
  ['OBF-0071249377512', "L'Oréal Paris"],
  ['OBF-3600523438075', "L'Oréal Men Expert"],
  ['OBF-3286010022042', 'Naturé Moi'],
  ['OBF-3140100143119', 'Pétrole Hahn'],
  ['OBF-3770000717662', 'La Rosée']
]);

const TITLE_OVERRIDES = new Map([
  ['OBF-3606000537750', 'CeraVe Facial Cleanser'],
  ['OBF-3337875722827', 'La Roche-Posay Effaclar Cleanser'],
  ['OBF-0062600962225', 'Clean & Clear Night Relaxing Cleanser'],
  ['OBF-5028197521097', 'The Co-operative Tea Tree Foaming Cleanser'],
  ['OBF-4010355583154', 'Balea Micellar Eye Makeup Remover Pads'],
  ['OBF-0018787774328', "Dr. Bronner's Lavender Pure-Castile Soap, 18-in-1"],
  ['OBF-3031449447153', 'Miss Den Extra-Gentle Nail Polish Remover'],
  ['OBF-5708048047029', 'EcoClean Nordic Toilet Cleaner'],
  ['OBF-3337875583626', 'La Roche-Posay Hyalu B5 Serum'],
  ['OBF-8809738316146', 'Beauty of Joseon Revive Eye Serum with Ginseng and Retinal, 30 ml'],
  ['OBF-8402001010002', 'Deliplus Repairing Facial Serum with Microcapsules'],
  ['OBF-20796716', 'Cien Eternal Orchid Serum'],
  ['OBF-3522930003243', 'Dark Spot Radiance Serum'],
  ['OBF-8719238042103', 'Eliza Jones Facial Serum'],
  ['OBF-3596710524105', 'Cosmia Bio Expert Duo-Age Serum'],
  ['OBF-5901018021122', 'Joanna Facial Serum'],
  ['OBF-3700914701181', 'Mlle Agathe Anti-Aging Serum'],
  ['OBF-5906071002705', 'Regenerum Regenerating Nail Serum'],
  ['OBF-3700211111928', 'Fleurance Nature Royal Elixir Serum'],
  ['OBF-8410412100076', 'Babaria Vitamin C Serum'],
  ['OBF-8682773091298', 'The Purest Solutions Vita-C Brightening Serum, 30 ml'],
  ['OBF-4751015928006', 'Himalaya Nourishing Lip Balm, 4.5 g'],
  ['OBF-8904256000109', 'Nivea Cocoa Nourish Body Lotion'],
  ['OBF-7798130375404', 'Idraet Thermal Moisturizer'],
  ['OBF-7798178623352', 'Eximia Hydra Mat Moisturizer'],
  ['OBF-0381371196944', 'Aveeno Daily Moisturizing Face Cream'],
  ['OBF-4005900369581', 'Nivea Body Lotion'],
  ['OBF-6281006506428', 'Vaseline Body Lotion'],
  ['OBF-4068706085123', 'Lacura Soft Body Lotion'],
  ['OBF-0381370036029', 'Aveeno Body Lotion'],
  ['OBF-4005808236879', 'Nivea Body Lotion'],
  ['OBF-03920038', 'Dove Body Lotion'],
  ['OBF-0056594002791', 'Nivea Body Lotion'],
  ['OBF-6223000659243', "Johnson's Shampoo"],
  ['OBF-3610340634185', 'Garnier Ultra Gentle Shampoo'],
  ['OBF-8480000443359', 'Deliplus Natural Shampoo'],
  ['OBF-8414227659491', 'Amalfi Pro Hair Shampoo'],
  ['OBF-3286010022042', 'Naturé Moi Extra-Gentle Shampoo'],
  ['OBF-3600550817584', 'Dessange Anti-Dryness Shampoo'],
  ['OBF-3140100143119', 'Pétrole Hahn Anti-Hair Loss Strengthening Shampoo'],
  ['OBF-4056489235620', 'Cien Seven Herb Shampoo'],
  ['OBF-3600542525800', 'Garnier Ultra Doux Intensive Repair Shampoo'],
  ['OBF-3600550274783', 'Dessange Micellar Nourishing Repair Shampoo'],
  ['OBF-8017596115485', 'Amo Essere Eco Magnolia Shampoo'],
  ['OBF-3178040675278', 'Fa Men Extreme Cool Shower Gel'],
  ['OBF-80466468', 'Dove Original Antiperspirant Stick for Women, 50 ml'],
  ['OBF-3600551146065', 'Narta InvisiMax Deodorant'],
  ['OBF-3600551145969', 'Narta 48H Deodorant'],
  ['OBF-4005808837359', 'Nivea Deodorant'],
  ['OBF-59095842', 'Dove Advanced Care Original Deodorant'],
  ['OBF-3450601032417', "L'Arbre Vert Argan and Witch Hazel Deodorant"],
  ['OBF-42345275', 'Nivea Double Effect Antiperspirant Roll-On'],
  ['OBF-3770000717662', 'La Rosée Fresh Deodorant'],
  ['OBF-3600550809312', 'Ushuaïa 24H Açores Pomegranate Deodorant'],
  ['OBF-3600551072074', 'Mennen Marine 24H Anti-Mark Deodorant for Men'],
  ['OBF-8711700934497', 'Unilever Sensitive Skin Deodorant Stick for Men'],
  ['OBF-4005808532452', 'Nivea Roll-On Deodorant'],
  ['OBF-8718951273719', 'Sanex Men 0% Deodorant'],
  ['OBF-4005900388636', 'Nivea Black & White Deodorant'],
  ['OBF-3450601040238', "L'Arbre Vert Cedarwood Deodorant"],
  ['OBF-3014230021404', 'Brut Original Deodorant Spray for Men, 200 ml'],
  ['OBF-3600551154947', 'Ushuaïa 48H Antiperspirant'],
  ['OBF-3337875553278', 'Vichy Mineral Roll-On Deodorant, Aluminum Salt-Free'],
  ['OBF-3600523438075', "L'Oréal Men Expert Invincible Sport 96H Roll-On"]
]);

const TEXT_REPLACEMENTS = [
  [/鈥檚/g, "'s"], [/鈥橭/g, "'O"], [/D茅odorant/gi, 'Deodorant'],
  [/S茅rum/gi, 'Serum'], [/s茅rum/gi, 'serum'], [/茅clat/gi, 'radiance'],
  [/L'Or茅al/gi, "L'Oréal"], [/Natur茅/gi, 'Naturé'], [/P茅trole/gi, 'Pétrole'],
  [/ros茅e/gi, 'Rosée'], [/fra卯cheur/gi, 'fresh'], [/c猫dre/gi, 'cedar'],
  [/r茅paration/gi, 'repair'], [/r茅sistance/gi, 'strengthening'],
  [/dess猫chement/gi, 'dryness'], [/r茅g茅n茅rant/gi, 'repairing'],
  [/d茅natur茅s/gi, 'damaged'], [/谩/g, 'a'], [/枚/g, 'o'], [/脟/g, 'c'],
  [/谋/g, 'i'], [/艧/g, 's'], [/盲/g, 'a'], [/脿/g, 'a'], [/莽/g, 'c'],
  [/茅/g, 'e'], [/猫/g, 'e'], [/卯/g, 'i'], [/�/g, '']
];

export function parseCatalogJson(source) {
  return JSON.parse(String(source).replace(/^\uFEFF/, ''));
}

function text(value) {
  let result = String(value || '').trim();
  for (const [pattern, replacement] of TEXT_REPLACEMENTS) result = result.replace(pattern, replacement);
  return result.replace(/\s+/g, ' ').trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function titleCaseStart(value) {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

function normalizeSize(value) {
  return text(value).replace(/(\d)\s*(ml|g|kg|oz)\b/gi, '$1 $2');
}

function dedupeVendor(title, vendor) {
  let remainder = text(title);
  const pattern = new RegExp(`^${escapeRegExp(vendor)}(?:\\s+|$)`, 'i');
  let count = 0;
  while (pattern.test(remainder)) {
    remainder = remainder.replace(pattern, '').trim();
    count += 1;
  }
  return count ? `${vendor}${remainder ? ` ${remainder}` : ''}` : remainder;
}

export function cleanVendor(record = {}) {
  return VENDOR_OVERRIDES.get(record.sku) || titleCaseStart(text(record.vendor)) || 'Unbranded';
}

export function cleanTitle(record = {}) {
  const override = TITLE_OVERRIDES.get(record.sku);
  if (override) return override;
  const vendor = cleanVendor(record);
  return normalizeSize(dedupeVendor(text(record.title), vendor))
    .replace(/\bPH\b/g, 'pH')
    .replace(/\b(ml|kg|oz)\b/gi, (unit) => unit.toLowerCase())
    .replace(/\bshampooing\b/gi, 'Shampoo')
    .replace(/\bdouchegel\b/gi, 'Shower Gel')
    .replace(/\banti-transpirant\b/gi, 'Antiperspirant');
}

function formatLabel(record) {
  const format = text(record.format).toLowerCase();
  const category = text(record.category).toLowerCase();
  if (format && format !== 'formula') return format;
  if (category.includes('deodorant')) return 'deodorant';
  if (category.includes('scalp')) return 'hair care product';
  if (category.includes('cleanser')) return 'cleanser';
  if (category.includes('serum')) return 'serum';
  if (category.includes('moistur')) return 'moisturizer';
  return 'personal care product';
}

function routineLabel(record) {
  const category = text(record.category).toLowerCase();
  if (category.includes('scalp')) return 'hair and scalp care';
  if (category.includes('deodorant')) return 'daily odor care';
  if (category.includes('body')) return 'body care';
  if (category.includes('cleanser')) return 'facial cleansing';
  if (category.includes('serum')) return 'facial care';
  if (category.includes('moistur')) return 'daily moisturizing';
  return 'daily personal care';
}

export function cleanDescription(record = {}) {
  const title = cleanTitle(record);
  const size = normalizeSize(record.size);
  const scent = text(record.scent);
  const sizePhrase = size ? ` in a ${size} size` : '';
  const scentPhrase = scent && !/^fragrance[- ]free$/i.test(scent)
    ? ` It has a ${scent.toLowerCase()} scent.`
    : scent ? ' It is fragrance-free.' : '';
  return `${title} is a ${formatLabel(record)} for ${routineLabel(record)}${sizePhrase}.${scentPhrase}`;
}

export function cleanImageAlt(record = {}, image = {}, index = 0) {
  const role = text(image.imageRole).replace(/_/g, ' ');
  const view = role || (index === 0 ? 'product' : 'label');
  return `${cleanTitle(record)} ${view} image`;
}

export function cleanCatalogRecord(record = {}) {
  const title = cleanTitle(record);
  const vendor = cleanVendor(record);
  const description = cleanDescription({ ...record, title, vendor });
  return {
    ...record,
    title,
    vendor,
    description,
    seoTitle: `${title} | ORSC MAKEYON`,
    seoDescription: description,
    images: (record.images || []).map((image, index) => ({
      ...image,
      alt: cleanImageAlt({ ...record, title, vendor }, image, index)
    }))
  };
}
