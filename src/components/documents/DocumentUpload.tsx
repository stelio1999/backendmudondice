import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import api from '../../services/api';
import { ArrowUpIcon, PaperClipIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface DocumentUploadProps {
  onUploadSuccess?: () => void;
}

type Feedback = { kind: 'ok' | 'error' | 'warn'; text: string } | null;

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const stripExtension = (name: string) => name.replace(/\.[^/.]+$/, '');

const DocumentUpload = ({ onUploadSuccess }: DocumentUploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (selected?: File) => {
    if (!selected) return;
    setFile(selected);
    if (!title) setTitle(stripExtension(selected.name));
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => pick(e.target.files?.[0]);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files?.[0]);
  };

  const removeFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      setFeedback({ kind: 'warn', text: 'Indique o título e escolha um ficheiro.' });
      return;
    }

    setUploading(true);
    setFeedback(null);

    const data = new FormData();
    data.append('file', file);
    data.append('title', title.trim());
    data.append('subject', subject.trim());

    try {
      await api.post('/documents/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFeedback({ kind: 'ok', text: 'Documento enviado.' });
      setTitle('');
      removeFile();
      onUploadSuccess?.();
      setTimeout(() => setFeedback(null), 3000);
    } catch (error) {
      const message = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
      setFeedback({ kind: 'error', text: message || 'Não foi possível enviar o documento.' });
    } finally {
      setUploading(false);
    }
  };

  const tone = {
    ok: 'text-brand-900 bg-brand-50',
    error: 'text-red-600 bg-red-500/10 dark:text-red-400',
    warn: 'text-amber-700 bg-amber-500/10 dark:text-amber-400',
  };

  return (
    <form onSubmit={submit}>
      <div
        onDrop={onDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        className={`composer !rounded-3xl ${dragging ? '!border-fg' : ''} ${uploading ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título do material"
          className="composer-field px-3"
          aria-label="Título do material"
        />
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Disciplina (ex.: Engenharia de Software)"
          className="composer-field mt-1 px-3 !text-sm text-muted"
          aria-label="Disciplina"
        />

        {file && (
          <div className="mx-3 mt-2 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-xs">
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <span className="text-muted">{formatSize(file.size)}</span>
            <button type="button" onClick={removeFile} aria-label="Remover ficheiro" className="text-muted hover:text-fg">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <label className="composer-tool cursor-pointer" title="Anexar ficheiro">
            <PaperClipIcon className="h-5 w-5" />
            <input
              ref={inputRef}
              type="file"
              onChange={onChange}
              accept=".pdf,.docx,.pptx,.jpg,.png,.txt,.xlsx"
              className="sr-only"
            />
          </label>
          <button type="submit" disabled={uploading || !file || !title.trim()} className="composer-send" aria-label="Enviar documento">
            <ArrowUpIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <p className="mt-2 px-2 text-xs text-muted">PDF, DOCX, PPTX, XLSX, TXT ou imagem. Pode arrastar o ficheiro para aqui.</p>

      {feedback && (
        <p role="status" className={`mt-3 rounded-xl px-3 py-2 text-xs ${tone[feedback.kind]}`}>
          {feedback.text}
        </p>
      )}
    </form>
  );
};

export default DocumentUpload;
