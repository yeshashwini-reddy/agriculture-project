// Purpose: Orchestrates retrieved knowledge, weather context, and cautious multilingual responses for /api/chat.
import { searchKnowledge } from './retrievalService.js';
import { getWeatherForDistrict } from './weatherService.js';
import { getMandiPrices } from './mandiService.js';
import { enforceSafetyRules } from './safetyService.js';

const LANG_KEY = (lang) => (['en', 'te', 'hi'].includes(lang) ? lang : 'en');

/**
 * Generates localized cautious advice, weather explanations, or follow-up answers.
 * Every response stays polite, formal, concise (split into <=25 word spoken segments on frontend), and source-labelled.
 * @param {object} payload - Chat request payload.
 * @returns {Promise<object>} Safe structured chat response.
 */
export async function generateAdvisoryResponse(payload) {
  const lang = LANG_KEY(payload.language);
  const {
    action = 'advise',
    crop = null,
    symptoms = [],
    district = '',
    growthStage = '',
    query = '',
    weather: clientWeather = null,
    knowledgeEntry = null,
  } = payload;

  // Handle mandi price query directly through mandiService
  if (action === 'mandi') {
    const mandiResult = await getMandiPrices(crop || query, district);
    if (!mandiResult.found) {
      const msg = {
        en: 'Please tell me the crop name, such as tomato, rice, cotton, or pulses.',
        te: 'దయచేసి టమాటా, వరి, పత్తి లేదా పప్పుధాన్యాలలో పంట పేరు చెప్పండి.',
        hi: 'कृपया फसल का नाम बताएं, जैसे टमाटर, धान, कपास या दलहन।',
      }[lang];
      return enforceSafetyRules({
        spokenText: msg,
        displayText: msg,
        needsCrop: true,
        source: 'Farmer Advisor Assistant',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      }, lang);
    }

    const m = mandiResult.mandi;
    const cropLabel = m.cropLabels[lang] || m.cropLabels.en;
    const marketLabel = m.marketName[lang] || m.marketName.en;
    const spokenText = {
      en: `${cropLabel} at ${marketLabel} is around ${m.modalPrice} rupees per quintal. This is simulated demo data.`,
      te: `${marketLabel}లో ${cropLabel} ధర క్వింటాల్‌కు సుమారు ${m.modalPrice} రూపాయలు. ఇది డెమో సమాచారం.`,
      hi: `${marketLabel} में ${cropLabel} का भाव लगभग ${m.modalPrice} रुपये प्रति क्विंटल है। यह डेमो डेटा है।`,
    }[lang];

    return enforceSafetyRules({
      spokenText,
      displayText: spokenText,
      mandi: m,
      source: m.source,
      timestamp: m.timestamp,
      isSimulated: m.isSimulated,
    }, lang);
  }

  // Fetch district weather if district was provided and weather not already supplied
  let weather = clientWeather;
  if (!weather && district) {
    const weatherResult = await getWeatherForDistrict(district);
    if (weatherResult.found) {
      weather = weatherResult.weather;
    }
  }

  // Handle follow-up questions using preserved session context (crop, weather, retrieved knowledge)
  if (action === 'follow_up') {
    const qLower = (query || '').toLowerCase();
    const asksRain = /rain|weather|wind|వర్ష|వాతావరణ|గాలి|बारिश|मौसम|हवा/.test(qLower);
    const asksWater = /water|irrigat|నీరు|తడి|సించ|सिंच|पानी/.test(qLower);
    const asksWhy = /why|cause|reason|ఎందుకు|కారణ|क्यों|कारण/.test(qLower);
    const asksSpray = /spray|pesticide|మందు|పిచికారీ|छिड़क|दवा/.test(qLower);

    let reply = '';
    if (asksSpray) {
      reply = {
        en: 'Do not spray before expected rain. Please consult your local KVK before choosing any spray.',
        te: 'వర్షం పడే అవకాశం ఉన్నప్పుడు పిచికారీ చేయవద్దు. ముందుగా స్థానిక కేవీకే నిపుణులను అడగండి.',
        hi: 'बारिश की संभावना से पहले छिड़काव न करें। किसी भी छिड़काव से पहले केवीके से सलाह लें।',
      }[lang];
    } else if (asksRain && weather) {
      const rainChance = weather.upcomingRainChance;
      reply = {
        en: `There is a ${rainChance}% chance of rain ahead. ${weather.shortForecast.en}`,
        te: `రాబోయే 24 గంటల్లో వర్షం పడే అవకాశం ${rainChance}% ఉంది.`,
        hi: `अगले 24 घंटों में बारिश की संभावना ${rainChance}% है।`,
      }[lang];
    } else if (asksWater) {
      const rainLikely = weather && (weather.upcomingRainChance >= 50 || weather.recentRainfallMm >= 8);
      if (rainLikely) {
        reply = {
          en: 'Because rain occurred or is expected and soil may stay moist, check root moisture before irrigating.',
          te: 'ఇటీవల వర్షం పడినందున లేదా వర్ష సూచన ఉన్నందున, నేల తేమను చూసి మాత్రమే నీరు పెట్టండి.',
          hi: 'हाल में बारिश या आगे बारिश की संभावना है, इसलिए जड़ की नमी देखकर ही सिंचाई करें।',
        }[lang];
      } else {
        reply = {
          en: 'Check soil moisture near the roots and consider your crop growth stage before watering tomorrow.',
          te: 'రేపు నీరు పెట్టే ముందు వేర్ల దగ్గర మట్టి తేమ మరియు పంట దశను గమనించండి.',
          hi: 'कल सिंचाई करने से पहले जड़ों की नमी और फसल की अवस्था जरूर जांचें।',
        }[lang];
      }
    } else if (asksWhy && knowledgeEntry) {
      reply = knowledgeEntry.possibleCauses?.[lang] || knowledgeEntry.possibleCauses?.en;
    } else {
      reply = {
        en: 'Keep monitoring the leaves daily. If symptoms spread, please contact the Kisan Call Centre at 1800-180-1551.',
        te: 'ఆకులను రోజూ గమనించండి. సమస్య పెరిగితే కిసాన్ కాల్ సెంటర్ 1800-180-1551 కు కాల్ చేయండి.',
        hi: 'पत्तों की रोज निगरानी करें। लक्षण बढ़ें तो किसान कॉल सेंटर 1800-180-1551 पर संपर्क करें।',
      }[lang];
    }

    return enforceSafetyRules({
      spokenText: reply,
      displayText: reply,
      weather,
      source: knowledgeEntry?.sourceOrganization || weather?.source || 'Farmer Advisor Seeded Knowledge',
      timestamp: new Date().toISOString(),
      isSimulated: weather ? Boolean(weather.isSimulated) : true,
    }, lang);
  }

  // Primary advisory retrieval
  const searchResult = searchKnowledge({
    crop,
    symptoms,
    query: `${crop || ''} ${(symptoms || []).join(' ')} ${growthStage || ''} ${query || ''}`,
    language: lang,
    weather,
  });

  if (searchResult.isLowConfidence || !searchResult.topEntry) {
    const lowConfText = {
      en: 'I am not sure. Can you send a photo, or should I connect you to an agricultural expert?',
      te: 'నాకు ఖచ్చితంగా తెలియడం లేదు. మీరు ఫోటో పంపగలరా, లేదా వ్యవసాయ నిపుణులతో మాట్లాడించాలా?',
      hi: 'मैं निश्चित नहीं हूं। क्या आप फोटो भेज सकते हैं, या मैं आपको कृषि विशेषज्ञ से जोड़ूं?',
    }[lang];

    return enforceSafetyRules({
      spokenText: lowConfText,
      displayText: lowConfText,
      isLowConfidence: true,
      confidence: searchResult.confidence,
      threshold: searchResult.threshold,
      confidenceReason: searchResult.confidenceReason,
      weather,
      escalateToExpert: true,
      source: searchResult.source,
      timestamp: new Date().toISOString(),
      isSimulated: weather ? Boolean(weather.isSimulated) : false,
    }, lang);
  }

  const entry = searchResult.topEntry;
  const steps = entry.safePreventivePractices.slice(0, 3).map((step) => ({
    icon: step.icon,
    text: step[lang] || step.en,
  }));

  const explanation = entry.explanations[lang] || entry.explanations.en;
  const possibleCause = entry.possibleCauses[lang] || entry.possibleCauses.en;

  return enforceSafetyRules({
    spokenText: explanation,
    displayText: explanation,
    possibleCause,
    steps,
    knowledgeEntry: entry,
    confidence: searchResult.confidence,
    threshold: searchResult.threshold,
    isLowConfidence: false,
    weather,
    source: `${entry.sourceOrganization} (${entry.sourceReference})`,
    timestamp: new Date().toISOString(),
    isSimulated: weather ? Boolean(weather.isSimulated) : false,
  }, lang);
}
