// Purpose: Extracts agricultural entities (crop, symptoms, district, weather, growth stage, language) from multilingual speech.
// Supports English, Telugu, Hindi, and common mixed-language transliterations.

const CROP_PATTERNS = [
  { key: 'tomato', terms: ['tomato', 'tamatar', 'tamata', 'టమాటా', 'టమోటా', 'टमाटर'] },
  { key: 'rice', terms: ['rice', 'paddy', 'dhan', 'vari', 'వరి', 'धान', 'चावल'] },
  { key: 'cotton', terms: ['cotton', 'kapas', 'patti', 'పత్తి', 'कपास'] },
  {
    key: 'pulses',
    terms: [
      'pulses', 'pulse', 'red gram', 'tur', 'arhar', 'green gram', 'moong', 'chana',
      'chickpea', 'kandi', 'pesara', 'minumu', 'పప్పు', 'కంది', 'పెసర', 'మినుము',
      'दलहन', 'अरहर', 'तूर', 'मूंग', 'चना',
    ],
  },
];

const SYMPTOM_PATTERNS = [
  { key: 'yellow_spots', terms: ['yellow spot', 'yellow spots', 'spots on leaves', 'blight', 'పసుపు మచ్చ', 'మచ్చలు', 'పీలే धब्बे', 'पीले धब्बे', 'पीला धब्बा'] },
  { key: 'leaf_curl', terms: ['curl', 'curling', 'curled', 'crinkle', 'ముడుచు', 'ముడత', 'मुड़', 'सिकुड़'] },
  { key: 'brown_spots', terms: ['brown spot', 'brown spots', 'blast', 'spindle', 'గోధుమ మచ్చ', 'అగ్గితెగులు', 'भूरे धब्बे', 'झोंका'] },
  { key: 'yellowing_leaves', terms: ['yellowing', 'pale yellow', 'turning yellow', 'yellow leaves', 'పసుపు రంగు', 'పాలిపో', 'పీలా पड़', 'पीला पड़', 'पीले पत्ते'] },
  { key: 'waterlogging', terms: ['waterlog', 'flood', 'flooded', 'submerged', 'stagnant', 'rotting', 'నీరు నిలిచి', 'ముంపు', 'వరద', 'जलभराव', 'बाढ़'] },
  { key: 'reddening_curling', terms: ['reddening', 'red leaves', 'turning red', 'ఎర్రబడ', 'ఎర్ర ఆకు', 'लाल हो'] },
  { key: 'boll_damage', terms: ['boll', 'bollworm', 'holes in boll', 'flower drop', 'కాయ రంధ్ర', 'పూత రాల', 'टिंडों में छेद', 'सुंडी'] },
  { key: 'pod_borer', terms: ['pod borer', 'holes in pod', 'pod hole', 'caterpillar', 'కాయతొలుచు', 'ఫలీ', 'फली में छेद', 'इल्ली'] },
  { key: 'yellow_mosaic', terms: ['mosaic', 'yellow patch', 'yellow patches', 'మచ్చల వల', 'चकत्ते', 'मोजेक'] },
  { key: 'wilting', terms: ['wilt', 'wilting', 'drooping', 'drying', 'dry plant', 'వాడిపో', 'ఎండిపో', 'मुरझा', 'सूख'] },
];

const GROWTH_STAGE_PATTERNS = [
  { key: 'seedling', terms: ['seedling', 'nursery', 'young', 'నారు', 'లేత', 'नर्सरी', 'छोटे पौधे'] },
  { key: 'vegetative', terms: ['vegetative', 'growing', 'leaf stage', 'ఎదిగే', 'बढ़वार'] },
  { key: 'flowering', terms: ['flowering', 'flower', 'bud', 'పూత', 'మొగ్గ', 'फूल'] },
  { key: 'fruiting', terms: ['fruiting', 'pod', 'boll', 'fruit', 'కాయ', 'పండు', 'फल', 'टिंडे', 'फली'] },
];

const WEATHER_MENTION_TERMS = ['rain', 'rained', 'raining', 'humid', 'humidity', 'wind', 'heat', 'hot', 'cloud', 'వర్షం', 'తేమ', 'గాలి', 'ఎండ', 'बारिश', 'नमी', 'हवा', 'गर्मी'];
const IRRIGATION_MENTION_TERMS = ['water', 'watering', 'irrigate', 'irrigation', 'drain', 'నీరు', 'తడి', 'సించ', 'सिंचाई', 'पानी'];
const PEST_MENTION_TERMS = ['pest', 'worm', 'insect', 'borer', 'whitefly', 'hopper', 'పురుగు', 'తెల్లదోమ', 'कीट', 'सुंडी', 'इल्ली', 'मक्खी'];
const DISEASE_MENTION_TERMS = ['disease', 'blight', 'fungus', 'rot', 'virus', 'mosaic', 'తెగులు', 'కుళ్ళు', 'रोग', 'फफूंद', 'झुलसा'];

// Common Telangana and Andhra Pradesh district aliases for client-side entity detection
const DISTRICT_PATTERNS = [
  { id: 'khammam', label: { en: 'Khammam', te: 'ఖమ్మం', hi: 'खम्मम' }, terms: ['khammam', 'ఖమ్మం', 'खम्मम'] },
  { id: 'warangal', label: { en: 'Warangal', te: 'వరంగల్', hi: 'वारंगल' }, terms: ['warangal', 'వరంగల్', 'वारंगल'] },
  { id: 'hanumakonda', label: { en: 'Hanumakonda', te: 'హనుమకొండ', hi: 'हनुमकोंडा' }, terms: ['hanumakonda', 'hanamkonda', 'హనుమకొండ', 'हनुमकोंडा'] },
  { id: 'hyderabad', label: { en: 'Hyderabad', te: 'హైదరాబాద్', hi: 'हैदराबाद' }, terms: ['hyderabad', 'secunderabad', 'హైదరాబాద్', 'हैदराबाद'] },
  { id: 'nalgonda', label: { en: 'Nalgonda', te: 'నల్గొండ', hi: 'नलगोंडा' }, terms: ['nalgonda', 'నల్గొండ', 'नलगोंडा'] },
  { id: 'karimnagar', label: { en: 'Karimnagar', te: 'కరీంనగర్', hi: 'करीमनगर' }, terms: ['karimnagar', 'కరీంనగర్', 'करीमनगर'] },
  { id: 'nizamabad', label: { en: 'Nizamabad', te: 'నిజామాబాద్', hi: 'निजामाबाद' }, terms: ['nizamabad', 'నిజామాబాద్', 'निजामाबाद'] },
  { id: 'adilabad', label: { en: 'Adilabad', te: 'ఆదిలాబాద్', hi: 'आदिलाबाद' }, terms: ['adilabad', 'ఆదిలాబాద్', 'आदिलाबाद'] },
  { id: 'mahabubnagar', label: { en: 'Mahabubnagar', te: 'మహబూబ్‌నగర్', hi: 'महबूबनगर' }, terms: ['mahabubnagar', 'mahbubnagar', 'మహబూబ్ నగర్', 'మహబూబ్‌నగర్', 'महबूबनगर'] },
  { id: 'rangareddy', label: { en: 'Rangareddy', te: 'రంగారెడ్డి', hi: 'रंगारेड्डी' }, terms: ['rangareddy', 'ranga reddy', 'రంగారెడ్డి', 'रंगारेड्डी'] },
  { id: 'sangareddy', label: { en: 'Sangareddy', te: 'సంగారెడ్డి', hi: 'संगारेड्डी' }, terms: ['sangareddy', 'sanga reddy', 'సంగారెడ్డి', 'संगारेड्डी'] },
  { id: 'suryapet', label: { en: 'Suryapet', te: 'సూర్యాపేట', hi: 'सूर्यापेट' }, terms: ['suryapet', 'సూర్యాపేట', 'सूर्यापेट'] },
  { id: 'siddipet', label: { en: 'Siddipet', te: 'సిద్దిపేట', hi: 'सिद्दीपेट' }, terms: ['siddipet', 'సిద్దిపేట', 'सिद्दीपेट'] },
  { id: 'vikarabad', label: { en: 'Vikarabad', te: 'వికారాబాద్', hi: 'विकाराबाद' }, terms: ['vikarabad', 'వికారాబాద్', 'विकाराबाद'] },
  { id: 'guntur', label: { en: 'Guntur', te: 'గుంటూరు', hi: 'गुंटूर' }, terms: ['guntur', 'గుంటూరు', 'गुंटूर'] },
  { id: 'krishna', label: { en: 'Krishna', te: 'కృష్ణా', hi: 'कृष्णा' }, terms: ['krishna', 'machilipatnam', 'కృష్ణా', 'कृष्णा'] },
  { id: 'ntr', label: { en: 'NTR (Vijayawada)', te: 'ఎన్టీఆర్ (విజయవాడ)', hi: 'एनटीआर (विजयवाड़ा)' }, terms: ['vijayawada', 'ntr', 'విజయవాడ', 'विजयवाड़ा'] },
  { id: 'kurnool', label: { en: 'Kurnool', te: 'కర్నూలు', hi: 'कर्नूल' }, terms: ['kurnool', 'కర్నూలు', 'कर्नूल'] },
  { id: 'ananthapuramu', label: { en: 'Ananthapuramu', te: 'అనంతపురం', hi: 'अनंतपुरम' }, terms: ['anantapur', 'ananthapuramu', 'అనంతపురం', 'अनंतपुर'] },
  { id: 'chittoor', label: { en: 'Chittoor', te: 'చిత్తూరు', hi: 'चित्तूर' }, terms: ['chittoor', 'చిత్తూరు', 'चित्तूर'] },
  { id: 'annamayya', label: { en: 'Annamayya (Madanapalle)', te: 'అన్నమయ్య', hi: 'अन्नमय्या' }, terms: ['annamayya', 'madanapalle', 'rayachoti', 'మదనపల్లె', 'అన్నమయ్య'] },
  { id: 'east_godavari', label: { en: 'East Godavari', te: 'తూర్పు గోదావరి', hi: 'पूर्वी गोदावरी' }, terms: ['east godavari', 'rajahmundry', 'రాజమండ్రి', 'తూర్పు గోదావరి'] },
  { id: 'west_godavari', label: { en: 'West Godavari', te: 'పశ్చిమ గోదావరి', hi: 'पश्चिम गोदावरी' }, terms: ['west godavari', 'bhimavaram', 'భీమవరం', 'పశ్చిమ గోదావరి'] },
  { id: 'visakhapatnam', label: { en: 'Visakhapatnam', te: 'విశాఖపట్నం', hi: 'विशाखापत्तनम' }, terms: ['visakhapatnam', 'vizag', 'విశాఖపట్నం', 'विशाखापत्तनम'] },
  { id: 'tirupati', label: { en: 'Tirupati', te: 'తిరుపతి', hi: 'तिरुपति' }, terms: ['tirupati', 'తిరుపతి', 'तिरुपति'] },
  { id: 'sri_potti_sriramulu_nellore', label: { en: 'SPSR Nellore', te: 'నెల్లూరు', hi: 'नेल्लोर' }, terms: ['nellore', 'నెల్లూరు', 'नेल्लोर'] },
  { id: 'ysr_kadapa', label: { en: 'YSR Kadapa', te: 'కడప', hi: 'कडपा' }, terms: ['kadapa', 'cuddapah', 'కడప', 'कडपा'] },
  { id: 'prakasam', label: { en: 'Prakasam', te: 'ప్రకాశం', hi: 'प्रकाशम' }, terms: ['prakasam', 'ongole', 'ప్రకాశం', 'ఒంగోలు', 'प्रकाशम'] },
  { id: 'srikakulam', label: { en: 'Srikakulam', te: 'శ్రీకాకుళం', hi: 'श्रीकाकुलम' }, terms: ['srikakulam', 'శ్రీకాకుళం', 'श्रीकाकुलम'] },
];

const LANGUAGE_PATTERNS = [
  { code: 'te', terms: ['telugu', 'తెలుగు', 'तेलुगु'] },
  { code: 'hi', terms: ['hindi', 'हिन्दी', 'हिंदी', 'హిందీ'] },
  { code: 'en', terms: ['english', 'ఇంగ్లీష్', 'अंग्रेजी', 'इंग्लिश'] },
];

function matchFirstPattern(lowerText, rawText, list) {
  for (const item of list) {
    if (item.terms.some((t) => lowerText.includes(t) || rawText.includes(t))) {
      return item.key || item.code || item.id;
    }
  }
  return null;
}

/**
 * Extracts structured agricultural entities from farmer speech or sample input.
 * @param {string} transcript - Raw transcript in English, Telugu, Hindi, or mixed speech.
 * @param {Array<object>} [districtDirectory] - Optional full district list loaded from backend.
 * @returns {object} Extracted entities object.
 */
export function extractEntities(transcript, districtDirectory = []) {
  const raw = String(transcript || '').trim();
  const lower = raw.toLowerCase();

  const crop = matchFirstPattern(lower, raw, CROP_PATTERNS);
  const symptoms = SYMPTOM_PATTERNS.filter((s) =>
    s.terms.some((t) => lower.includes(t) || raw.includes(t))
  ).map((s) => s.key);

  const growthStage = matchFirstPattern(lower, raw, GROWTH_STAGE_PATTERNS);
  const languageSelection = matchFirstPattern(lower, raw, LANGUAGE_PATTERNS);

  let district = null;
  let districtName = null;

  // First check full backend-loaded district directory if available (covers all 59 Telangana/AP districts)
  if (Array.isArray(districtDirectory) && districtDirectory.length > 0) {
    const matched = districtDirectory.find(
      (d) =>
        lower.includes(d.name.en.toLowerCase()) ||
        raw.includes(d.name.te) ||
        raw.includes(d.name.hi) ||
        d.aliases.some((a) => lower.includes(a.toLowerCase()) || raw.includes(a))
    );
    if (matched) {
      district = matched.id;
      districtName = matched.name;
    }
  }

  if (!district) {
    const matchedLocal = DISTRICT_PATTERNS.find((d) =>
      d.terms.some((t) => lower.includes(t) || raw.includes(t))
    );
    if (matchedLocal) {
      district = matchedLocal.id;
      districtName = matchedLocal.label;
    }
  }

  const weatherMentions = WEATHER_MENTION_TERMS.filter(
    (t) => lower.includes(t) || raw.includes(t)
  );
  const irrigationMentions = IRRIGATION_MENTION_TERMS.filter(
    (t) => lower.includes(t) || raw.includes(t)
  );
  const pestMentions = PEST_MENTION_TERMS.filter(
    (t) => lower.includes(t) || raw.includes(t)
  );
  const diseaseMentions = DISEASE_MENTION_TERMS.filter(
    (t) => lower.includes(t) || raw.includes(t)
  );

  return {
    crop,
    symptoms,
    growthStage,
    district,
    districtName,
    languageSelection,
    weatherMentions,
    irrigationMentions,
    pestMentions,
    diseaseMentions,
  };
}
