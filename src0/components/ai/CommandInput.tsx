import { useEffect, useState } from 'react';
import api from '../../services/api';
import Composer from '../ui/Composer';
import { useSpeech } from '../../hooks/useSpeech';

interface ChatMessage {
  type: 'user' | 'assistant';
  content: string;
}

interface CommandInputProps {
  history: ChatMessage[];
  onUserMessage: (text: string) => void;
  onResponse: (text: string, conversationId?: string) => void;
  conversationId: string | null;
  focusSignal?: number;
  onFailure: (text: string) => void;
  prefill?: { text: string; id: number } | null;
}

const CommandInput = ({ history, onUserMessage, onResponse, onFailure, prefill, conversationId, focusSignal }: CommandInputProps) => {
  const [command, setCommand] = useState('');

  useEffect(() => {
    if (prefill) setCommand(prefill.text);
  }, [prefill]);

  const [busy, setBusy] = useState(false);
  const { listening, start } = useSpeech(setCommand, onFailure);

  const submit = async () => {
    const text = command.trim();
    if (!text || busy) return;

    setCommand('');
    setBusy(true);
    onUserMessage(text);

    try {
      const recent = history.slice(-10).map((m) => ({
        role: m.type,
        content: m.content.trimStart().startsWith('{') ? '(exame apresentado ao estudante)' : m.content.slice(0, 3000),
      }));
      const res = await api.post('/ai/command', { command: text, history: recent, conversationId });
      if (res.data?.response) onResponse(res.data.response, res.data.conversationId);
    } catch (error) {
      const message = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
      onFailure(message || 'Falha na comunicação com o servidor.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Composer
        value={command}
        onChange={setCommand}
        onSubmit={submit}
        busy={busy}
        onMic={start}
        listening={listening}
        placeholder="Pergunte à Mudondice"
        autoFocus
        focusSignal={focusSignal}
      />
      <p className="mt-2 text-center text-xs text-muted">
        A Mudondice pode cometer erros. Confirme as informações importantes com o seu professor.
      </p>
    </div>
  );
};

export default CommandInput;
