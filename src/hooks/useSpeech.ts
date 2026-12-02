import { useCallback, useState } from 'react';

type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
};

export const useSpeech = (onText: (text: string) => void, onFail?: (message: string) => void) => {
  const [listening, setListening] = useState(false);

  const start = useCallback(() => {
    const w = window as unknown as Record<string, new () => Recognition>;
    const Engine = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Engine) {
      onFail?.('O seu navegador não suporta reconhecimento de voz.');
      return;
    }
    const rec = new Engine();
    rec.lang = 'pt-MZ';
    rec.interimResults = true;
    rec.onresult = (e) => {
      let text = '';
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      onText(text);
    };
    rec.onerror = () => {
      onFail?.('Não foi possível usar o microfone.');
      setListening(false);
    };
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }, [onText, onFail]);

  return { listening, start };
};
