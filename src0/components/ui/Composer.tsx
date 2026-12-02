import { useEffect, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { ArrowUpIcon, MicrophoneIcon, StopIcon } from '@heroicons/react/24/solid';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  busy?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  onMic?: () => void;
  listening?: boolean;
  leading?: ReactNode;
  className?: string;
  focusSignal?: number;
}

const Composer = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Escreva uma mensagem',
  busy = false,
  disabled = false,
  autoFocus = false,
  onMic,
  listening = false,
  leading,
  className = '',
  focusSignal = 0,
}: ComposerProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (focusSignal) ref.current?.focus();
  }, [focusSignal]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  const canSend = value.trim().length > 0 && !busy && !disabled;

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <div className={`composer ${className}`} onClick={() => ref.current?.focus()}>
      <textarea
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className="composer-field scrollbar-thin"
        aria-label={placeholder}
      />
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-1">{leading}</div>
        <div className="flex items-center gap-1.5">
          {onMic && (
            <button
              type="button"
              onClick={onMic}
              className={`composer-tool ${listening ? 'bg-red-500/10 text-red-500' : ''}`}
              aria-label="Ditar mensagem"
            >
              <MicrophoneIcon className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend && !busy}
            className="composer-send"
            aria-label={busy ? 'A responder' : 'Enviar mensagem'}
          >
            {busy ? <StopIcon className="h-4 w-4" /> : <ArrowUpIcon className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Composer;
