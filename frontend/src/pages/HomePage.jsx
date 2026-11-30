// Purpose: Main voice-first home screen of Farmer Advisor integrating all UI modules and conversation flows.
import React, { useState } from 'react';
import { Volume2, Languages, HelpCircle, History, MessageSquare, MapPin } from 'lucide-react';
import { useConnectionStatus } from '../hooks/useConnectionStatus.js';
import { useConversation } from '../hooks/useConversation.js';
import { Header } from '../components/layout/Header.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { ConnectionStatus } from '../components/layout/ConnectionStatus.jsx';
import { DemoBadge } from '../components/layout/DemoBadge.jsx';
import { SessionControls } from '../components/layout/SessionControls.jsx';
import { MicrophoneButton } from '../components/voice/MicrophoneButton.jsx';
import { Transcript } from '../components/voice/Transcript.jsx';
import { AIResponseCard } from '../components/conversation/AIResponseCard.jsx';
import { ConfirmationCard } from '../components/conversation/ConfirmationCard.jsx';
import { AdviceStepCard } from '../components/conversation/AdviceStepCard.jsx';
import { RepeatButton } from '../components/conversation/RepeatButton.jsx';
import { CropSymptomDisplay } from '../components/data/CropSymptomDisplay.jsx';
import { WeatherCard } from '../components/data/WeatherCard.jsx';
import { MandiPriceCard } from '../components/data/MandiPriceCard.jsx';
import { ExpertSupportCard } from '../components/support/ExpertSupportCard.jsx';
import { CameraCapture } from '../components/support/CameraCapture.jsx';
import { VisualSymptomPicker } from '../components/accessibility/VisualSymptomPicker.jsx';
import { CONVERSATION_STATES } from '../utils/constants.js';
import { LANGUAGES } from '../i18n/languageConfig.js';
import { formatTimestamp } from '../utils/helpers.js';

export function HomePage() {
  const { connectionStatus, backendMode } = useConnectionStatus();
  const {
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
    repeatLastResponse,
  } = useConversation(connectionStatus);

  const [showHistory, setShowHistory] = useState(false);

  const isConfirming =
    session.currentState === CONVERSATION_STATES.CONFIRM_PROBLEM ||
    session.currentState === CONVERSATION_STATES.ASK_PERMISSION;

  const confirmPrompt =
    session.currentState === CONVERSATION_STATES.CONFIRM_PROBLEM
      ? `${session.lastSpokenText || ''}`
      : t.prompts.askPermission;

  const isAskingDistrict = session.currentState === CONVERSATION_STATES.ASK_DISTRICT;
  const isLowConfidence =
    session.currentState === CONVERSATION_STATES.LOW_CONFIDENCE || session.isLowConfidence;

  // Prominent sample districts to display when asking district
  const popularDistrictIds = ['khammam', 'warangal', 'hyderabad', 'nalgonda', 'guntur', 'kurnool', 'annamayya'];
  const suggestedDistricts = districts.length > 0
    ? districts.filter((d) => popularDistrictIds.includes(d.id))
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-cream-100 text-agri-900">
      <Header t={t}>
        <ConnectionStatus status={connectionStatus} t={t} />
        <DemoBadge
          backendMode={backendMode}
          t={t}
          onRunDemo={runDemoScenario}
          isRunningDemo={session.demoScenarioActive}
        />
      </Header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 space-y-5">
        {/* Connection Offline Banner */}
        {connectionStatus === 'offline' && (
          <div
            role="alert"
            className="rounded-2xl bg-red-800 text-white p-4 font-semibold text-base sm:text-lg shadow-sm"
          >
            {t.connection.offlineBanner}
          </div>
        )}

        {/* Audio Unlock Banner (Browsers block autoplay speech before user interaction) */}
        {!session.audioUnlocked && (
          <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3 text-amber-950">
              <Volume2 className="w-8 h-8 text-amber-700 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-lg">{t.app.startAudioButton}</p>
                <p className="text-sm sm:text-base text-amber-900">{t.language.prompt}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleUnlockAudio}
              className="touch-target w-full sm:w-auto px-6 py-3 rounded-xl bg-agri-700 hover:bg-agri-600 text-white font-bold text-lg shadow-md transition-all active:scale-95"
            >
              {t.app.startAudioButton}
            </button>
          </div>
        )}

        {/* Language Selection: 3 Large Accessible Buttons */}
        <section
          aria-label={t.language.heading}
          className="bg-white rounded-2xl border border-cream-300 p-4 sm:p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center gap-2 text-agri-800 font-bold text-base">
            <Languages className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
            <h2>{t.language.heading}</h2>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {Object.values(LANGUAGES).map((lang) => {
              const active = session.language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => selectLanguage(lang.code)}
                  aria-pressed={active}
                  className={`touch-target min-h-[58px] flex flex-col items-center justify-center rounded-xl border-2 font-bold transition-all ${
                    active
                      ? 'bg-agri-700 border-agri-800 text-white shadow-md'
                      : 'bg-cream-50 border-cream-300 text-agri-900 hover:bg-agri-50'
                  }`}
                >
                  <span className="text-lg leading-tight">{lang.nativeLabel}</span>
                  <span className={`text-xs ${active ? 'text-cream-100' : 'text-agri-700'}`}>
                    {lang.englishName}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Extracted Details Pill Display */}
        <CropSymptomDisplay
          crop={session.crop}
          symptoms={session.symptoms}
          districtName={session.districtName}
          district={session.district}
          language={session.language}
          t={t}
        />

        {/* Central Voice Microphone Section */}
        <section
          aria-label="Voice Controls"
          className="bg-white rounded-3xl border-2 border-cream-300 shadow-md p-6 sm:p-8 flex flex-col items-center justify-center"
        >
          <MicrophoneButton
            isListening={stt.isListening}
            isSpeaking={tts.isSpeaking}
            currentState={session.currentState}
            isSupported={stt.isSupported}
            t={t}
            onToggle={toggleMicrophone}
          />
        </section>

        {/* Live / Last Spoken Farmer Transcript */}
        <Transcript
          interimTranscript={stt.interimTranscript}
          lastTranscript={session.lastTranscript}
          t={t}
        />

        {/* Assistant Response Card */}
        <AIResponseCard
          lastSpokenText={session.lastSpokenText}
          dataType={session.adviceDataType}
          missingVoice={tts.missingVoice}
          t={t}
        >
          <RepeatButton
            isSpeaking={tts.isSpeaking}
            hasSpokenText={Boolean(session.lastSpokenText)}
            t={t}
            onRepeat={repeatLastResponse}
            onStop={tts.stop}
          />
        </AIResponseCard>

        {/* Confirmation Card (Step 4 & Step 8) */}
        {isConfirming && (
          <ConfirmationCard
            promptText={confirmPrompt}
            t={t}
            onYes={() => handleConfirmation(true)}
            onNo={() => handleConfirmation(false)}
          />
        )}

        {/* District Prompt Quick Select (Step 5) */}
        {isAskingDistrict && suggestedDistricts.length > 0 && (
          <section
            aria-label={t.sections.districtPickerHeading}
            className="bg-white rounded-2xl border-2 border-agri-500 p-4 sm:p-5 space-y-3 shadow-sm"
          >
            <div className="flex items-center gap-2 text-agri-900 font-bold text-base">
              <MapPin className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
              <h3>{t.sections.districtPickerHeading}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedDistricts.map((d) => {
                const label = d.name?.[session.language] || d.name?.en || d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => submitDistrictSelection(d)}
                    className="touch-target px-4 py-2.5 rounded-xl bg-cream-50 hover:bg-agri-50 border border-cream-300 text-agri-900 font-semibold text-base transition-colors"
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Visual Crop + Symptom Picker (Fallback on silence / noise / unsupported speech) */}
        {(session.showVisualPickers || session.currentState === CONVERSATION_STATES.NOISE_FALLBACK) && (
          <VisualSymptomPicker t={t} onConfirmSelection={submitVisualSelection} />
        )}

        {/* Up to 3 Safe Agricultural Advice Steps */}
        {session.adviceSteps && session.adviceSteps.length > 0 && (
          <AdviceStepCard
            steps={session.adviceSteps}
            possibleCause={session.possibleCause}
            source={session.adviceSource}
            dataType={session.adviceDataType}
            t={t}
          />
        )}

        {/* District Weather Card */}
        {session.weather && (
          <WeatherCard
            weather={session.weather}
            language={session.language}
            t={t}
          />
        )}

        {/* Mandi Price Card */}
        {session.mandi && (
          <MandiPriceCard
            mandi={session.mandi}
            language={session.language}
            t={t}
          />
        )}

        {/* Low Confidence / Expert Escalation Card */}
        <ExpertSupportCard t={t} highlighted={isLowConfidence} />

        {/* Optional Crop Photo Camera Backup */}
        <CameraCapture
          t={t}
          capturedPhotoUrl={session.capturedPhotoUrl}
          onPhotoChange={(url) => updateSession({ capturedPhotoUrl: url })}
        />

        {/* Sample Voice Prompts (Tap to test if microphone unavailable) */}
        <section
          aria-label={t.sections.samplePhrasesHeading}
          className="bg-white rounded-2xl border border-cream-300 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <div className="flex items-center gap-2 text-agri-800 font-bold text-base">
            <HelpCircle className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
            <h2>{t.sections.samplePhrasesHeading}</h2>
          </div>
          <div className="flex flex-col gap-2">
            {t.samples.map((sampleText, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => processFarmerInput(sampleText)}
                className="touch-target text-left px-4 py-2.5 rounded-xl bg-cream-50 hover:bg-agri-50 border border-cream-300 text-agri-900 font-medium text-base transition-colors"
              >
                "{sampleText}"
              </button>
            ))}
          </div>
        </section>

        {/* Session Conversation History Accordion */}
        {session.history && session.history.length > 0 && (
          <section
            aria-label={t.sections.historyHeading}
            className="bg-white rounded-2xl border border-cream-300 p-4 sm:p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-agri-800 font-bold text-base">
                <History className="w-5 h-5 text-agri-700 shrink-0" aria-hidden="true" />
                <h2>{t.sections.historyHeading} ({session.history.length})</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="touch-target px-3 py-1.5 rounded-lg text-sm font-semibold text-agri-700 hover:bg-cream-100"
              >
                {showHistory ? 'Hide' : 'Show'}
              </button>
            </div>

            {showHistory && (
              <ul className="space-y-2.5 max-h-80 overflow-y-auto pt-2">
                {session.history.map((item) => (
                  <li
                    key={item.id}
                    className={`p-3 rounded-xl text-base ${
                      item.role === 'farmer'
                        ? 'bg-cream-100 border border-cream-300 text-agri-900 ml-4'
                        : 'bg-agri-50 border border-agri-200 text-agri-900 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-agri-700 mb-1">
                      <span>{item.role === 'farmer' ? t.voice.transcriptLabel : t.app.title}</span>
                      <span>{formatTimestamp(item.timestamp, LANGUAGES[session.language]?.speechLocale)}</span>
                    </div>
                    <p className="leading-snug">{item.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Session Reset / Clear Controls */}
        <section aria-label="Session Controls" className="pt-2">
          <SessionControls
            t={t}
            onNewConversation={startNewConversation}
            onResetSession={startNewConversation}
            onClearSession={clearAllSession}
          />
        </section>
      </main>

      <Footer t={t} />
    </div>
  );
}
