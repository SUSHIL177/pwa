import type { VoiceLanguage } from "../types";

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export interface SpeechCallbacks {
  onStart?: () => void;
  onInterim?: (transcript: string) => void;
  onFinal?: (transcript: string) => void;
  onError?: (errorCode: string) => void;
  onEnd?: () => void;
}

export interface ActiveSpeechSession {
  stop: () => void;
  abort: () => void;
}

/**
 * Starts a native Web Speech API recognition session (zero cost, browser built-in).
 */
export function startSpeechRecognition(
  language: VoiceLanguage,
  callbacks: SpeechCallbacks,
  continuous = false
): ActiveSpeechSession | null {
  if (!isSpeechRecognitionSupported()) {
    callbacks.onError?.("not-supported");
    return null;
  }

  const RecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!RecognitionCtor) {
    callbacks.onError?.("not-supported");
    return null;
  }

  const recognition = new RecognitionCtor();
  recognition.lang = language;
  recognition.continuous = continuous;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalBuffer = "";
  let deliveredFinal = false;

  recognition.onstart = () => {
    callbacks.onStart?.();
  };

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript ?? "";
      if (res.isFinal) {
        finalBuffer += (finalBuffer ? " " : "") + text.trim();
      } else {
        interim += text;
      }
    }
    if (interim.trim()) {
      callbacks.onInterim?.((finalBuffer ? finalBuffer + " " : "") + interim.trim());
    }
    if (finalBuffer.trim() && !continuous) {
      deliveredFinal = true;
      callbacks.onFinal?.(finalBuffer.trim());
    } else if (finalBuffer.trim() && continuous) {
      callbacks.onInterim?.(finalBuffer.trim());
    }
  };

  recognition.onerror = (event) => {
    callbacks.onError?.(event.error || "unknown");
  };

  recognition.onend = () => {
    if (!deliveredFinal && finalBuffer.trim()) {
      deliveredFinal = true;
      callbacks.onFinal?.(finalBuffer.trim());
    }
    callbacks.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError?.("start-failed");
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // already stopped
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // already aborted
      }
    },
  };
}
