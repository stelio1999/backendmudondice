import { useEffect, useRef } from 'react';

interface AnswerBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const AnswerBox = ({ value, onChange, placeholder = 'Escreva a sua resposta' }: AnswerBoxProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <div className="composer !rounded-3xl !pb-3" onClick={() => ref.current?.focus()}>
      <textarea
        ref={ref}
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="composer-field scrollbar-thin"
        aria-label={placeholder}
      />
    </div>
  );
};

export default AnswerBox;
