// Purpose: Orchestrates the Farmer Advisor voice conversation flow, state transitions, backend calls, offline fallback, and demo scenario.
import { useEffect, useRef, useCallback, useState } from 'react';
import { useSession } from '../context/SessionContext.jsx';
import { useSpeechSynthesis } from './useSpeechSynthesis.js';
import { useSpeechRecognition } from './useSpeechRecognition.js';
import { getTranslations, LANGUAGES } from '../i18n/languageConfig.js';
import { CONVERSATION_STATES, MAX_VOICE_RETRIES } from '../utils/constants.js';
import { transitionState } from '../conversation/stateMachine.js';
import { extractEntities } from '../conversation/entityExtractor.js';
import { parseIntent } from '../conversation/intentParser.js';
import { fetchWeatherByDistrict, fetchDistrictList } from '../services/weatherService.js';
import { fetchMandiPrice } from '../services/mandiService.js';
import { requestChatAdvice } from '../services/aiService.js';
import { getOfflineFallbackAdvice } from '../offline/offlineCache.js';

/**
 * Main conversation controller connecting speech I/O, entity extraction, backend APIs, and UI states.
 */
export function useConversation(connectionStatus) {
  const {
    session,
    updateSession,
    appendHistory,
    startNewConversation,
    clearAllSession,
  } = useSession();

  const [districts, setDistricts] = useState([]);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const t = getTranslations(session.language);
  const tts = useSpeechSynthesis(session.language);

  // Load supported districts once when connected
  useEffect(() => {
    if (connectionStatus === 'offline') return;
    fetchDistrictList()
      .then((res) => {
        if (Array.isArray(res.districts)) {
          setDistricts(res.districts);
        }
      })
      .catch(() => {
        // Client-side district fallback in entityExtractor continues to work seamlessly
      });
  }, [connectionStatus]);

  const speakAndRecord = useCallback(
    async (text, overrideLang = null, meta = {}) => {
      if (!text) return;
      const activeLang = overrideLang || sessionRef.current.language;
      updateSession({ lastSpokenText: text });
      appendHistory('agent', text, meta);
      if (sessionRef.current.audioUnlocked) {
        await tts.speak(text, activeLang);
      }
    },
    [appendHistory, tts, updateSession]
  );

  /**
   * Unlocks browser audio autoplay via user tap and speaks the initial language prompt.
   */
  const handleUnlockAudio = useCallback(async () => {
    updateSession({ audioUnlocked: true });
    const dict = getTranslations(sessionRef.current.language);
    const prompt = dict.language.prompt;
    updateSession({ lastSpokenText: prompt });
    appendHistory('agent', prompt);
    await tts.speak(prompt, sessionRef.current.language);
  }, [appendHistory, tts, updateSession]);

  /**
   * Switches active language and moves into asking the farmer's problem.
   */
  const selectLanguage = useCallback(
    async (langCode) => {
      const validLang = LANGUAGES[langCode] ? langCode : 'en';
      const dict = getTranslations(validLang);
      const nextState = transitionState(
        sessionRef.current.currentState,
        CONVERSATION_STATES.ASK_PROBLEM
      );

      updateSession({
        language: validLang,
        languageChosen: true,
        audioUnlocked: true,
        currentState: nextState,
      });

      await speakAndRecord(dict.prompts.askProblem, validLang);
    },
    [speakAndRecord, updateSession]
  );

  /**
   * Fetches weather (when online) and calls backend /api/chat or offline fallback for crop advice.
   */
  const runKnowledgeAndWeatherPipeline = useCallback(
    async ({ crop, symptoms, district, growthStage, queryText }) => {
      const current = sessionRef.current;
      const lang = current.language;
      const dict = getTranslations(lang);

      // Step 5: Ask district if missing and online
      if (!district && connectionStatus !== 'offline') {
        updateSession({
          currentState: transitionState(current.currentState, CONVERSATION_STATES.ASK_DISTRICT),
        });
        await speakAndRecord(dict.prompts.askDistrict, lang);
        return;
      }

      // Offline fallback branch
      if (connectionStatus === 'offline') {
        const offlineResult = getOfflineFallbackAdvice({
          crop,
          symptom: symptoms[0] || null,
          language: lang,
        });

        if (!offlineResult) {
          updateSession({
            currentState: transitionState(current.currentState, CONVERSATION_STATES.LOW_CONFIDENCE),
            isLowConfidence: true,
          });
          await speakAndRecord(dict.prompts.lowConfidence, lang, { dataType: 'OFFLINE KNOWLEDGE' });
          return;
        }

        updateSession({
          knowledgeEntry: null,
          adviceSteps: offlineResult.steps,
          adviceSource: offlineResult.source,
          adviceTimestamp: offlineResult.timestamp,
          adviceDataType: 'OFFLINE KNOWLEDGE',
          possibleCause: '',
          isLowConfidence: false,
          currentState: transitionState(current.currentState, CONVERSATION_STATES.ASK_PERMISSION),
        });

        await speakAndRecord(offlineResult.spokenText, lang, { dataType: 'OFFLINE KNOWLEDGE' });
        await speakAndRecord(dict.prompts.askPermission, lang);
        return;
      }

      // Step 6: Weather check
      updateSession({
        currentState: transitionState(current.currentState, CONVERSATION_STATES.WEATHER_CHECK),
      });

      let weatherData = current.weather;
      if (district && (!weatherData || weatherData.districtId !== district)) {
        try {
          weatherData = await fetchWeatherByDistrict(district);
          updateSession({ weather: weatherData });
          const weatherSummary =
            weatherData.shortForecast?.[lang] || weatherData.shortForecast?.en;
          if (weatherSummary) {
            await speakAndRecord(weatherSummary, lang, {
              dataType: weatherData.dataType,
            });
          }
        } catch {
          // Proceed even if weather lookup had an issue
        }
      }

      // Step 7: Retrieve knowledge via backend /api/chat
      updateSession({
        currentState: transitionState(
          CONVERSATION_STATES.WEATHER_CHECK,
          CONVERSATION_STATES.RETRIEVE_KNOWLEDGE
        ),
      });

      try {
        const chatResponse = await requestChatAdvice({
          language: lang,
          action: 'advise',
          crop,
          symptoms,
          district,
          growthStage,
          query: queryText,
          weather: weatherData,
        });

        if (chatResponse.isLowConfidence || chatResponse.escalateToExpert) {
          updateSession({
            isLowConfidence: true,
            confidence: chatResponse.confidence,
            adviceSource: chatResponse.source,
            adviceTimestamp: chatResponse.timestamp,
            currentState: transitionState(
              CONVERSATION_STATES.RETRIEVE_KNOWLEDGE,
              CONVERSATION_STATES.LOW_CONFIDENCE
            ),
          });
          await speakAndRecord(chatResponse.spokenText, lang);
          return;
        }

        updateSession({
          knowledgeEntry: chatResponse.knowledgeEntry || null,
          adviceSteps: chatResponse.steps || [],
          possibleCause: chatResponse.possibleCause || '',
          adviceSource: chatResponse.source || '',
          adviceTimestamp: chatResponse.timestamp || '',
          adviceDataType: chatResponse.isSimulated ? 'SIMULATED (DEMO)' : 'SEEDED KNOWLEDGE',
          confidence: chatResponse.confidence,
          isLowConfidence: false,
          currentState: transitionState(
            CONVERSATION_STATES.RETRIEVE_KNOWLEDGE,
            CONVERSATION_STATES.ASK_PERMISSION
          ),
        });

        await speakAndRecord(chatResponse.spokenText, lang);
        // Step 8: Ask permission before reading advice steps
        await speakAndRecord(dict.prompts.askPermission, lang);
      } catch {
        // Fallback to offline knowledge if API call dropped unexpectedly
        const offlineResult = getOfflineFallbackAdvice({
          crop,
          symptom: symptoms[0] || null,
          language: lang,
        });
        if (offlineResult) {
          updateSession({
            adviceSteps: offlineResult.steps,
            adviceSource: offlineResult.source,
            adviceTimestamp: offlineResult.timestamp,
            adviceDataType: 'OFFLINE KNOWLEDGE',
            currentState: CONVERSATION_STATES.ASK_PERMISSION,
          });
          await speakAndRecord(offlineResult.spokenText, lang, { dataType: 'OFFLINE KNOWLEDGE' });
          await speakAndRecord(dict.prompts.askPermission, lang);
        } else {
          updateSession({ currentState: CONVERSATION_STATES.LOW_CONFIDENCE, isLowConfidence: true });
          await speakAndRecord(dict.prompts.lowConfidence, lang);
        }
      }
    },
    [connectionStatus, speakAndRecord, updateSession]
  );

  /**
   * Handles YES / NO confirmation responses for both Step 4 (confirm crop & symptoms) and Step 8 (permission).
   */
  const handleConfirmation = useCallback(
    async (accepted) => {
      const current = sessionRef.current;
      const lang = current.language;
      const dict = getTranslations(lang);

      appendHistory('farmer', accepted ? dict.buttons.yes : dict.buttons.no);

      if (current.currentState === CONVERSATION_STATES.CONFIRM_PROBLEM) {
        if (!accepted) {
          updateSession({
            crop: null,
            symptoms: [],
            confirmedProblem: false,
            currentState: transitionState(current.currentState, CONVERSATION_STATES.ASK_PROBLEM),
          });
          await speakAndRecord(dict.prompts.confirmAskAgain, lang);
          return;
        }

        updateSession({ confirmedProblem: true });
        await runKnowledgeAndWeatherPipeline({
          crop: current.crop,
          symptoms: current.symptoms,
          district: current.district,
          growthStage: current.growthStage,
          queryText: current.lastTranscript,
        });
        return;
      }

      if (current.currentState === CONVERSATION_STATES.ASK_PERMISSION) {
        if (!accepted) {
          updateSession({
            adviceSteps: [],
            currentState: transitionState(current.currentState, CONVERSATION_STATES.EXPERT_ESCALATION),
          });
          await speakAndRecord(dict.prompts.permissionDeclined, lang);
          return;
        }

        // Step 9: Speak up to 3 cautious recommendations
        updateSession({
          currentState: transitionState(current.currentState, CONVERSATION_STATES.GIVE_ADVICE),
        });

        await speakAndRecord(dict.prompts.adviceIntro, lang);
        for (const step of current.adviceSteps.slice(0, 3)) {
          await speakAndRecord(step.text, lang);
        }

        updateSession({
          currentState: transitionState(
            CONVERSATION_STATES.GIVE_ADVICE,
            CONVERSATION_STATES.FOLLOW_UP
          ),
        });
        await speakAndRecord(dict.prompts.followUpReady, lang);
      }
    },
    [appendHistory, runKnowledgeAndWeatherPipeline, speakAndRecord, updateSession]
  );

  /**
   * Core pipeline processing any spoken transcript or sample button text.
   */
  const processFarmerInput = useCallback(
    async (rawText) => {
      const text = String(rawText || '').trim();
      if (!text) return;

      const current = sessionRef.current;
      const lang = current.language;
      const dict = getTranslations(lang);

      updateSession({
        lastTranscript: text,
        noiseRetries: 0,
        showVisualPickers: false,
        currentState: transitionState(current.currentState, CONVERSATION_STATES.PROCESSING),
      });
      appendHistory('farmer', text);

      const entities = extractEntities(text, districts);
      const intent = parseIntent(text, entities, current.currentState);

      // Step 1: Language selection by voice
      if (intent === 'select_language' && entities.languageSelection) {
        await selectLanguage(entities.languageSelection);
        return;
      }

      if (intent === 'repeat') {
        if (current.lastSpokenText && sessionRef.current.audioUnlocked) {
          await tts.speak(current.lastSpokenText, lang);
        }
        updateSession({ currentState: current.currentState });
        return;
      }

      if (intent === 'expert_help') {
        updateSession({
          currentState: transitionState(current.currentState, CONVERSATION_STATES.EXPERT_ESCALATION),
        });
        await speakAndRecord(dict.support.kccDescription, lang);
        return;
      }

      if (intent === 'confirm_yes' && (current.currentState === CONVERSATION_STATES.CONFIRM_PROBLEM || current.currentState === CONVERSATION_STATES.ASK_PERMISSION)) {
        await handleConfirmation(true);
        return;
      }

      if (intent === 'confirm_no' && (current.currentState === CONVERSATION_STATES.CONFIRM_PROBLEM || current.currentState === CONVERSATION_STATES.ASK_PERMISSION)) {
        await handleConfirmation(false);
        return;
      }

      // Mandi price lookup flow
      if (intent === 'mandi_query' || current.currentState === CONVERSATION_STATES.MANDI_FLOW) {
        if (connectionStatus === 'offline') {
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(dict.prompts.offlineMandiUnavailable, lang);
          return;
        }

        const cropToCheck = entities.crop || current.crop;
        const districtToCheck = entities.district || current.district;

        if (!cropToCheck) {
          updateSession({
            currentState: transitionState(current.currentState, CONVERSATION_STATES.MANDI_FLOW),
          });
          await speakAndRecord(dict.prompts.askCropForMandi, lang);
          return;
        }

        try {
          const mandiData = await fetchMandiPrice(cropToCheck, districtToCheck);
          updateSession({
            crop: cropToCheck,
            district: districtToCheck || current.district,
            districtName: entities.districtName || current.districtName,
            mandi: mandiData,
            currentState: CONVERSATION_STATES.FOLLOW_UP,
          });
          const cropLabel = mandiData.cropLabels?.[lang] || cropToCheck;
          const marketLabel = mandiData.marketName?.[lang] || mandiData.marketName?.en;
          const msg = {
            en: `${cropLabel} at ${marketLabel} is around ${mandiData.modalPrice} rupees per quintal. This is simulated demo data.`,
            te: `${marketLabel}లో ${cropLabel} ధర క్వింటాల్‌కు సుమారు ${mandiData.modalPrice} రూపాయలు. ఇది నమూనా డెమో సమాచారం.`,
            hi: `${marketLabel} में ${cropLabel} का भाव लगभग ${mandiData.modalPrice} रुपये प्रति क्विंटल है। यह डेमो डेटा है।`,
          }[lang];
          await speakAndRecord(msg, lang, { dataType: mandiData.dataType });
        } catch {
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(dict.prompts.askCropForMandi, lang);
        }
        return;
      }

      // District answer when awaiting district
      if (intent === 'district_only' && entities.district) {
        const updatedDistrict = entities.district;
        updateSession({
          district: updatedDistrict,
          districtName: entities.districtName,
        });

        if (current.crop && current.confirmedProblem) {
          await runKnowledgeAndWeatherPipeline({
            crop: current.crop,
            symptoms: current.symptoms,
            district: updatedDistrict,
            growthStage: current.growthStage,
            queryText: current.lastTranscript,
          });
          return;
        }

        // Direct weather check if farmer only asked about weather + district
        if (connectionStatus === 'offline') {
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(dict.prompts.offlineWeatherUnavailable, lang);
          return;
        }

        try {
          const weatherData = await fetchWeatherByDistrict(updatedDistrict);
          updateSession({
            weather: weatherData,
            currentState: CONVERSATION_STATES.FOLLOW_UP,
          });
          const summary = weatherData.shortForecast?.[lang] || weatherData.shortForecast?.en;
          await speakAndRecord(summary, lang, { dataType: weatherData.dataType });
        } catch {
          updateSession({ currentState: CONVERSATION_STATES.ASK_DISTRICT });
          await speakAndRecord(dict.prompts.askDistrict, lang);
        }
        return;
      }

      // Weather-only question
      if (intent === 'weather_query') {
        if (connectionStatus === 'offline') {
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(dict.prompts.offlineWeatherUnavailable, lang);
          return;
        }

        const targetDistrict = entities.district || current.district;
        if (!targetDistrict) {
          updateSession({
            district: '',
            currentState: CONVERSATION_STATES.ASK_DISTRICT,
          });
          await speakAndRecord(dict.prompts.askDistrict, lang);
          return;
        }

        try {
          const weatherData = await fetchWeatherByDistrict(targetDistrict);
          updateSession({
            district: targetDistrict,
            districtName: entities.districtName || current.districtName,
            weather: weatherData,
            currentState: CONVERSATION_STATES.FOLLOW_UP,
          });
          const summary = weatherData.shortForecast?.[lang] || weatherData.shortForecast?.en;
          await speakAndRecord(summary, lang, { dataType: weatherData.dataType });
        } catch {
          updateSession({ currentState: CONVERSATION_STATES.ASK_DISTRICT });
          await speakAndRecord(dict.prompts.askDistrict, lang);
        }
        return;
      }

      // Follow-up question with preserved session context
      if (intent === 'follow_up' && current.confirmedProblem) {
        if (connectionStatus === 'offline') {
          const offlineResult = getOfflineFallbackAdvice({
            crop: current.crop,
            symptom: current.symptoms[0] || null,
            language: lang,
          });
          const fallbackMsg = offlineResult?.spokenText || dict.prompts.offlineWeatherUnavailable;
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(fallbackMsg, lang, { dataType: 'OFFLINE KNOWLEDGE' });
          return;
        }

        try {
          const followUpResp = await requestChatAdvice({
            language: lang,
            action: 'follow_up',
            crop: current.crop,
            symptoms: current.symptoms,
            district: current.district,
            growthStage: current.growthStage,
            query: text,
            weather: current.weather,
            knowledgeEntry: current.knowledgeEntry,
          });
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(followUpResp.spokenText, lang);
        } catch {
          updateSession({ currentState: CONVERSATION_STATES.FOLLOW_UP });
          await speakAndRecord(dict.prompts.followUpReady, lang);
        }
        return;
      }

      // Crop problem flow -> Mandatory Step 4 Confirmation before ANY crop advice!
      if (intent === 'crop_problem' || entities.crop || entities.symptoms.length > 0) {
        const nextCrop = entities.crop || current.crop;
        const nextSymptoms =
          entities.symptoms.length > 0 ? entities.symptoms : current.symptoms;
        const nextDistrict = entities.district || current.district;

        updateSession({
          crop: nextCrop,
          symptoms: nextSymptoms,
          growthStage: entities.growthStage || current.growthStage,
          district: nextDistrict,
          districtName: entities.districtName || current.districtName,
          confirmedProblem: false,
          currentState: CONVERSATION_STATES.CONFIRM_PROBLEM,
        });

        const cropText = nextCrop ? dict.crops[nextCrop] || nextCrop : '';
        const symptomText =
          nextSymptoms.length > 0
            ? nextSymptoms.map((s) => dict.symptoms[s] || s).join(', ')
            : '';

        const confirmPhrase = [cropText, symptomText].filter(Boolean).join(', ');
        const prompt = `${confirmPhrase}. ${dict.prompts.confirmSuffix}`;
        await speakAndRecord(prompt, lang);
        return;
      }

      // Unclear speech triggers low confidence escalation
      updateSession({
        isLowConfidence: true,
        currentState: CONVERSATION_STATES.LOW_CONFIDENCE,
      });
      await speakAndRecord(dict.prompts.lowConfidence, lang);
    },
    [
      appendHistory,
      connectionStatus,
      districts,
      handleConfirmation,
      runKnowledgeAndWeatherPipeline,
      selectLanguage,
      speakAndRecord,
      tts,
      updateSession,
    ]
  );

  /**
   * Handles silence or recognition errors: 2 polite retries, then opens visual pickers.
   */
  const handleSilenceOrError = useCallback(
    async (reason) => {
      const current = sessionRef.current;
      const dict = getTranslations(current.language);

      if (reason === 'unsupported') {
        updateSession({
          showVisualPickers: true,
          currentState: CONVERSATION_STATES.NOISE_FALLBACK,
        });
        await speakAndRecord(dict.voice.noiseFallbackIntro, current.language);
        return;
      }

      const nextRetryCount = current.noiseRetries + 1;
      if (nextRetryCount <= MAX_VOICE_RETRIES) {
        updateSession({
          noiseRetries: nextRetryCount,
          currentState: CONVERSATION_STATES.NOISE_FALLBACK,
        });
        await speakAndRecord(dict.voice.noiseRetry, current.language);
      } else {
        updateSession({
          noiseRetries: nextRetryCount,
          showVisualPickers: true,
          currentState: CONVERSATION_STATES.NOISE_FALLBACK,
        });
        await speakAndRecord(dict.voice.noiseFallbackIntro, current.language);
      }
    },
    [speakAndRecord, updateSession]
  );

  const stt = useSpeechRecognition({
    language: session.language,
    onFinalResult: processFarmerInput,
    onSilenceOrError: handleSilenceOrError,
  });

  const toggleMicrophone = useCallback(() => {
    if (!sessionRef.current.audioUnlocked) {
      updateSession({ audioUnlocked: true });
    }
    if (tts.isSpeaking) {
      tts.stop();
    }
    if (stt.isListening) {
      stt.stopListening();
    } else {
      updateSession({ currentState: CONVERSATION_STATES.LISTENING });
      stt.startListening();
    }
  }, [stt, tts, updateSession]);

  /**
   * Handles submission from the visual crop & symptom pickers (no typing fallback).
   */
  const submitVisualSelection = useCallback(
    async (crop, symptom) => {
      const current = sessionRef.current;
      const dict = getTranslations(current.language);
      const summary = `${dict.crops[crop] || crop}, ${dict.symptoms[symptom] || symptom}`;

      updateSession({
        crop,
        symptoms: [symptom],
        confirmedProblem: false,
        showVisualPickers: false,
        noiseRetries: 0,
        lastTranscript: summary,
        currentState: CONVERSATION_STATES.CONFIRM_PROBLEM,
      });

      appendHistory('farmer', summary);
      await speakAndRecord(`${summary}. ${dict.prompts.confirmSuffix}`, current.language);
    },
    [appendHistory, speakAndRecord, updateSession]
  );

  /**
   * Handles tapping a district button directly when asked for district.
   */
  const submitDistrictSelection = useCallback(
    async (districtObj) => {
      if (!districtObj) return;
      const current = sessionRef.current;
      const lang = current.language;
      const label = districtObj.name?.[lang] || districtObj.name?.en || districtObj.id;

      updateSession({
        district: districtObj.id,
        districtName: districtObj.name,
        lastTranscript: label,
      });
      appendHistory('farmer', label);

      if (current.crop && current.confirmedProblem) {
        await runKnowledgeAndWeatherPipeline({
          crop: current.crop,
          symptoms: current.symptoms,
          district: districtObj.id,
          growthStage: current.growthStage,
          queryText: current.lastTranscript,
        });
      } else {
        await processFarmerInput(label);
      }
    },
    [appendHistory, processFarmerInput, runKnowledgeAndWeatherPipeline, updateSession]
  );

  /**
   * Runs the 10-step judge demonstration scenario in Telugu cleanly end-to-end.
   */
  const runDemoScenario = useCallback(async () => {
    clearAllSession();
    updateSession({ audioUnlocked: true, demoScenarioActive: true });

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    // 1. Select Telugu
    await selectLanguage('te');
    await wait(700);

    // 2-3. Farmer describes tomato yellow spots after rain -> 4. Confirms crop & symptoms first
    await processFarmerInput(
      'మా టమాటా మొక్కల ఆకులపై పసుపు మచ్చలు ఉన్నాయి, కొన్ని రోజుల క్రితం వర్షం పడింది.'
    );
    await wait(900);

    // 5. Farmer confirms YES -> asks for district (since district not given yet)
    await handleConfirmation(true);
    await wait(800);

    // 6-8. Farmer gives district Khammam -> fetches demo weather, retrieves knowledge, asks permission
    await processFarmerInput('ఖమ్మం');
    await wait(1100);

    // 9. Farmer grants permission YES -> gives 3 short Telugu recommendations
    await handleConfirmation(true);
    await wait(900);

    // 10. Accepts a follow-up question in Telugu
    await processFarmerInput('రేపు నీరు పెట్టవచ్చా?');
    updateSession({ demoScenarioActive: false });
  }, [clearAllSession, handleConfirmation, processFarmerInput, selectLanguage, updateSession]);

  return {
    session,
    t,
    districts,
    tts,
    stt,
    updateSession,
    handleUnlockAudio,
    selectLanguage,
    toggleMicrophone,
    processFarmerInput,
    handleConfirmation,
    submitVisualSelection,
    submitDistrictSelection,
    runDemoScenario,
    startNewConversation,
    clearAllSession,
    repeatLastResponse: () => {
      if (session.lastSpokenText) {
        updateSession({ audioUnlocked: true });
        tts.speak(session.lastSpokenText, session.language);
      }
    },
  };
}
