import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, X, WifiOff, Wand2, Send } from "lucide-react";
import type { DictionaryRule, VoiceLanguage } from "../types";
import type { TranslationBundle } from "../i18n/translations";
import {
  isSpeechRecognitionSupported,
  startSpeechRecognition,
  type ActiveSpeechSession,
} from "../utils/speechRecognition";

interface VoiceAssistantModalProps {
  open: boolean;
  t: TranslationBundle;
  voiceLanguage: VoiceLanguage;
  isOnline: boolean;
  dictionary: DictionaryRule[];
  onVoiceLanguageChange: (lang: VoiceLanguage) => void;
  onExecutePhrase: (phrase: string) => void;
  onClose: () => void;
}

const EXAMPLE_PHRASES = [
  "Breaking flooring 60 square foot rate 50",
  "Staircase tapa top granite fixing 160 running foot 190",
  "Italian marble 3 piece lump sum 55000",
  "Electrical wiring 12 point rate 450",
  "Waterproofing terrace 1 job lump sum 25000",
  "Interior painting 800 square foot rate 22",
  "Rapat bahar nikalna 6000",
  "Transportation aur loading 4500",
  "change item 2 quantity to 160",
  "delete item 4",
  "make material 40000",
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  open,
  t,
  voiceLanguage,
  isOnline,
  onVoiceLanguageChange,
  onExecutePhrase,
  onClose,
}) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedPhrase, setTypedPhrase] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const sessionRef = useRef<ActiveSpeechSession | null>(null);
  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    if (!open) {
      sessionRef.current?.abort();
      sessionRef.current = null;
      setListening(false);
      setTranscript("");
      setErrorMsg(null);
    }
  }, [open]);

  if (!open) return null;

  const stopListening = () => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setListening(false);
  };

  const toggleMic = () => {
    setErrorMsg(null);
    if (listening) {
      stopListening();
      return;
    }

    if (!supported) {
      setErrorMsg(t.voiceUnsupportedWarning);
      return;
    }

    setTranscript("");
    const session = startSpeechRecognition(
      voiceLanguage,
      {
        onStart: () => setListening(true),
        onInterim: (interim) => setTranscript(interim),
        onFinal: (finalText) => {
          setTranscript(finalText);
          setListening(false);
          onExecutePhrase(finalText);
          onClose();
        },
        onError: (code) => {
          setListening(false);
          if (code === "not-allowed" || code === "service-not-allowed") {
            setErrorMsg(t.voiceMicDenied);
          } else if (code === "network") {
            setErrorMsg(t.voiceNetworkError);
          } else if (code === "no-speech") {
            setErrorMsg(t.voiceNoSpeech);
          } else {
            setErrorMsg(t.voiceNetworkError);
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

  const handleRunTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedPhrase.trim()) return;
    onExecutePhrase(typedPhrase.trim());
    setTypedPhrase("");
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-red-100 text-brand-red flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 id="voice-modal-title" className="font-extrabold text-slate-900 text-lg leading-tight">
                {t.voiceModalTitle}
              </h2>
              <p className="text-xs text-slate-500">{t.speakButtonSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopListening();
              onClose();
            }}
            className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600"
            aria-label={t.closeBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t.voiceLangLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onVoiceLanguageChange("hi-IN")}
                className={`min-h-[44px] px-3 rounded-xl text-sm font-bold border transition ${
                  voiceLanguage === "hi-IN"
                    ? "bg-brand-red text-white border-brand-red shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {t.voiceHindiOption}
              </button>
              <button
                type="button"
                onClick={() => onVoiceLanguageChange("en-IN")}
                className={`min-h-[44px] px-3 rounded-xl text-sm font-bold border transition ${
                  voiceLanguage === "en-IN"
                    ? "bg-brand-slate text-white border-brand-slate shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {t.voiceEnglishOption}
              </button>
            </div>
          </div>

          {!isOnline && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-amber-900 text-xs leading-relaxed">
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>{t.voiceOfflineWarning}</span>
            </div>
          )}

          <div className="flex flex-col items-center py-3 gap-3">
            <button
              type="button"
              onClick={toggleMic}
              className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition transform active:scale-95 ${
                listening
                  ? "bg-brand-red text-white voice-pulse"
                  : supported
                    ? "bg-brand-red hover:bg-brand-red-dark text-white"
                    : "bg-slate-300 text-slate-600"
              }`}
              aria-label={listening ? t.voiceStopBtn : t.voiceTapToStart}
            >
              {listening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>
            <div className="text-center">
              <div className={`font-bold text-base ${listening ? "text-brand-red" : "text-slate-800"}`}>
                {listening ? t.voiceListening : t.voiceTapToStart}
              </div>
              {transcript && (
                <div className="mt-2 px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-800 font-medium">
                  “{transcript}”
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-900 font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleRunTyped} className="space-y-2 border-t border-slate-100 pt-4">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Wand2 className="w-3.5 h-3.5" />
              <span>{t.voiceTypeTestLabel}</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={typedPhrase}
                onChange={(e) => setTypedPhrase(e.target.value)}
                placeholder={t.voiceTypeTestPlaceholder}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-[15px] focus:border-brand-red focus:ring-2 focus:ring-red-100 outline-none"
              />
              <button
                type="submit"
                disabled={!typedPhrase.trim()}
                className="px-4 min-h-[46px] rounded-xl bg-brand-slate text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden xs:inline">{t.voiceRunPhraseBtn}</span>
              </button>
            </div>
          </form>

          <div className="space-y-2 pb-2">
            <div className="text-xs font-bold text-slate-500">{t.voiceTryExamples}</div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    onExecutePhrase(phrase);
                    onClose();
                  }}
                  className="text-left text-xs font-medium bg-slate-50 hover:bg-red-50 hover:text-brand-red hover:border-red-200 text-slate-700 border border-slate-200 rounded-xl px-3 py-2 transition leading-snug"
                >
                  “{phrase}”
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
