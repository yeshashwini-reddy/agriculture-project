// Purpose: Classifies the farmer's conversational intent in English, Telugu, Hindi, and mixed speech.

const YES_TERMS = [
  'yes', 'yeah', 'yep', 'correct', 'right', 'ok', 'okay', 'sure', 'please', 'tell me',
  'అవును', 'సరే', 'కరెక్ట్', 'చెప్పండి', 'అలాగే',
  'हाँ', 'हां', 'जी', 'सही', 'ठीक', 'बताइए', 'बोलिए',
];

const NO_TERMS = [
  'no', 'nope', 'wrong', 'incorrect', 'not', 'stop', 'cancel',
  'కాదు', 'తప్పు', 'వద్దు',
  'नहीं', 'गलत', 'मत',
];

const REPEAT_TERMS = ['repeat', 'again', 'say again', 'మళ్ళీ', 'दोबारा', 'फिर से'];
const EXPERT_TERMS = ['expert', 'doctor', 'call', 'kisan', 'kvk', 'helpline', 'నిపుణ', 'కాల్', 'विशेषज्ञ', 'कॉल', 'हेल्पलाइन'];
const MANDI_TERMS = ['mandi', 'price', 'rate', 'market', 'cost', 'ధర', 'మార్కెట్', 'రేటు', 'మండీ', 'मंडी', 'भाव', 'दाम', 'कीमत', 'रेट'];
const WEATHER_TERMS = ['weather', 'rain', 'wind', 'forecast', 'temperature', 'irrigate', 'water tomorrow', 'వాతావరణం', 'వర్షం', 'గాలి', 'मौसम', 'बारिश', 'हवा'];
const FOLLOWUP_TERMS = ['why', 'how', 'should i', 'what if', 'water', 'spray', 'ఎందుకు', 'నీరు', 'పిచికారీ', 'क्यों', 'सिंचाई', 'पानी', 'छिड़काव'];

function containsAny(lower, raw, list) {
  return list.some((term) => lower.includes(term) || raw.includes(term));
}

/**
 * Determines the primary intent from transcript text and extracted entities.
 * @param {string} transcript - Raw transcript.
 * @param {object} entities - Output from extractEntities().
 * @param {string} currentState - Active conversation state.
 * @returns {string} Intent identifier.
 */
export function parseIntent(transcript, entities, currentState) {
  const raw = String(transcript || '').trim();
  const lower = raw.toLowerCase();

  if (!raw) return 'unclear';

  if (entities.languageSelection && currentState === 'LANGUAGE_SELECT') {
    return 'select_language';
  }

  if (containsAny(lower, raw, REPEAT_TERMS)) {
    return 'repeat';
  }

  if (containsAny(lower, raw, EXPERT_TERMS)) {
    return 'expert_help';
  }

  // Confirmation or permission prompts treat yes/no with highest priority
  if (currentState === 'CONFIRM_PROBLEM' || currentState === 'ASK_PERMISSION') {
    if (containsAny(lower, raw, YES_TERMS)) return 'confirm_yes';
    if (containsAny(lower, raw, NO_TERMS)) return 'confirm_no';
  }

  if (containsAny(lower, raw, MANDI_TERMS)) {
    return 'mandi_query';
  }

  if (
    currentState === 'ASK_DISTRICT' &&
    entities.district &&
    !entities.crop &&
    entities.symptoms.length === 0
  ) {
    return 'district_only';
  }

  if (currentState === 'FOLLOW_UP' && (containsAny(lower, raw, FOLLOWUP_TERMS) || containsAny(lower, raw, WEATHER_TERMS))) {
    return 'follow_up';
  }

  if (entities.crop || entities.symptoms.length > 0) {
    return 'crop_problem';
  }

  if (containsAny(lower, raw, WEATHER_TERMS)) {
    return 'weather_query';
  }

  if (containsAny(lower, raw, YES_TERMS)) return 'confirm_yes';
  if (containsAny(lower, raw, NO_TERMS)) return 'confirm_no';

  if (entities.district) return 'district_only';

  return 'unclear';
}
