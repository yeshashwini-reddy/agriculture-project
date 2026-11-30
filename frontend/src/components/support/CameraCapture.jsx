// Purpose: Optional camera capture component with native rear-camera file input, retake, and honest DEMO label.
import React, { useRef, useState } from 'react';
import { Camera, RotateCcw, CheckCircle2 } from 'lucide-react';

/**
 * Allows the farmer to optionally take a crop photo using native camera capture.
 * Never claims real AI disease identification when no vision model is connected.
 */
export function CameraCapture({ t, capturedPhotoUrl, onPhotoChange }) {
  const inputRef = useRef(null);
  const [demoChecked, setDemoChecked] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDemoChecked(false);
      onPhotoChange(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleRetake = () => {
    setDemoChecked(false);
    onPhotoChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  return (
    <section
      aria-label={t.sections.cameraHeading}
      className="bg-white rounded-2xl border border-cream-300 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-agri-900">{t.sections.cameraHeading}</h2>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-400">
          {t.badges.demoMode}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {!capturedPhotoUrl ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="touch-target w-full min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-cream-100 hover:bg-agri-50 border-2 border-dashed border-agri-600 text-agri-900 font-bold text-lg transition-colors px-4 py-3"
        >
          <Camera className="w-6 h-6 text-agri-700 shrink-0" aria-hidden="true" />
          <span>{t.buttons.takePhoto}</span>
        </button>
      ) : (
        <div className="space-y-3">
          <img
            src={capturedPhotoUrl}
            alt={t.sections.cameraHeading}
            className="w-full max-h-64 object-cover rounded-xl border border-cream-300"
          />

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleRetake}
              className="touch-target flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-agri-900 font-semibold text-base px-4 py-2"
            >
              <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.buttons.retakePhoto}</span>
            </button>

            <button
              type="button"
              onClick={() => setDemoChecked(true)}
              className="touch-target flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-agri-700 hover:bg-agri-600 text-white font-semibold text-base px-4 py-2"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.buttons.analyzePhotoDemo}</span>
            </button>
          </div>

          {demoChecked && (
            <p className="text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3.5 py-2.5">
              {t.support.cameraNote}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
