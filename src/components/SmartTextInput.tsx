import React, { useRef, useState } from "react";
import { Mic, MicOff, Sparkles } from "lucide-react";
import type { DictionaryRule, VoiceLanguage } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import { formatClientName, formatContractorText } from "../utils/textFormatter";
import {
  isSpeechRecognitionSupported,
  startSpeechRecognition,
  type ActiveSpeechSession,
} from "../utils/speechRecognition";

interface SmartTextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  voiceLanguage: VoiceLanguage;
  dictionary: DictionaryRule[];
  t: TranslationBundle;
  isProperNoun?: boolean;
  enableMic?: boolean;
  enableCleanButton?: boolean;
  suggestions?: string[]; // Optional quick-fill chips (never restrictive)
  suggestionsLabel?: string;
  onNotify?: (msg: string, detail?: string, tone?: "success" | "warning" | "error") => void;
}

export const SmartTextInput: React.FC<SmartTextInputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 2,
  voiceLanguage,
  dictionary,
  t,
  isProperNoun = false,
  enableMic = true,
  enableCleanButton = true,
  suggestions,
  suggestionsLabel,
  onNotify,
}) => {
  const [listening, setListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const sessionRef = useRef<ActiveSpeechSession | null>(null);

  const handleClean = () => {
    if (!value.trim()) return;
    const cleaned = isProperNoun
      ? formatClientName(value, dictionary)
      : formatContractorText(value, dictionary);
    onChange(cleaned);
    onNotify?.(t.formattedToast, cleaned, "success");
  };

  const toggleMic = () => {
    if (listening) {
      sessionRef.current?.stop();
      setListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      onNotify?.(t.voiceUnsupportedWarning, undefined, "warning");
      return;
    }

    if (!navigator.onLine) {
      onNotify?.(t.voiceOfflineWarning, undefined, "warning");
    }

    const session = startSpeechRecognition(
      voiceLanguage,
      {
        onStart: () => setListening(true),
        onFinal: (transcript) => {
          const formatted = isProperNoun
            ? formatClientName(transcript, dictionary)
            : formatContractorText(transcript, dictionary);
          onChange(formatted);
          onNotify?.(t.formattedToast, `"${transcript}" → "${formatted}"`, "success");
        },
        onError: (code) => {
          setListening(false);
          if (code === "not-allowed" || code === "service-not-allowed") {
            onNotify?.(t.voiceMicDenied, undefined, "error");
          } else if (code === "network") {
            onNotify?.(t.voiceNetworkError, undefined, "warning");
          } else if (code === "no-speech") {
            onNotify?.(t.voiceNoSpeech, undefined, "warning");
          }
        },
        onEnd: () => {
          setListening(false);
          sessionRef.current = null;
        },
      },
      false
    );

    sessionRef.current = session;
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-[16px] text-slate-900 placeholder:text-slate-400 focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none transition";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[14px] font-bold text-slate-800">{label}</label>
        <div className="flex items-center gap-1.5">
          {suggestions && suggestions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 min-h-[30px] transition"
            >
              {showSuggestions ? t.hideSummary : suggestionsLabel || t.suggestionsLabel}
            </button>
          )}
          {enableCleanButton && (
            <button
              type="button"
              onClick={handleClean}
              disabled={!value.trim()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed transition min-h-[30px]"
              title={t.cleanFormatBtn}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.cleanFormatBtn}</span>
            </button>
          )}
          {enableMic && (
            <button
              type="button"
              onClick={toggleMic}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition ${
                listening
                  ? "bg-brand-red text-white border-brand-red voice-pulse"
                  : "bg-slate-50 text-brand-red border-slate-200 hover:bg-red-50"
              }`}
              aria-label={listening ? t.voiceStopBtn : `${t.speakButtonTitle} - ${label}`}
              title={listening ? t.voiceFieldListening : voiceLanguage}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={`${inputClass} resize-y min-h-[68px]`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputClass} min-h-[46px]`}
        />
      )}

      {/* Optional quick-fill suggestion chips */}
      {showSuggestions && suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {suggestions.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => {
                onChange(sug);
                setShowSuggestions(false);
              }}
              className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-slate-50 hover:bg-red-50 hover:text-brand-red hover:border-red-200 border border-slate-200 text-slate-700 transition"
            >
              {sug}
            </button>
          ))}
        </div>
      )}

      {listening && (
        <div className="text-xs font-semibold text-brand-red flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
          {t.voiceFieldListening} ({voiceLanguage})
        </div>
      )}
    </div>
  );
};
