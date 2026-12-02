// CAMINHO: frontend/src/components/documents/DocumentUpload.tsx
import React, { useState, useRef } from 'react';
import api from '../../services/api';
import { 
  DocumentArrowUpIcon, 
  XMarkIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  ArrowUpCircleIcon
} from '@heroicons/react/24/outline';

interface DocumentUploadProps {
  onUploadSuccess?: () => void;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      if (!title) {
        const nameWithoutExt = e.target.files[0].name.replace(/\.[^/.]+$/, '');
        setTitle(nameWithoutExt);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      const nameWithoutExt = e.dataTransfer.files[0].name.replace(/\.[^/.]+$/, '');
      if (!title) setTitle(nameWithoutExt);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) {
      setMessage('⚠️ Preencha o título e selecione um ficheiro.');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('✅ Documento enviado com sucesso!');
      setFile(null);
      setTitle('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      if (onUploadSuccess) onUploadSuccess();
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage(`❌ ${error.response?.data?.error || 'Erro no upload.'}`);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('word')) return '📝';
    if (fileType?.includes('powerpoint')) return '📊';
    if (fileType?.includes('image')) return '🖼️';
    return '📎';
  };

  return (
    <form onSubmit={handleUpload} className="space-y-2">
      {/* Campo combinado: Título + Upload + Botão */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Título do documento
        </label>
        
        {/* Área de drop (envolve o input de título e o upload) */}
        <div
          ref={dropRef}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative rounded-xl border-2 transition-all duration-200 ${
            isDragging
              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 scale-[1.01]'
              : file
              ? 'border-green-500 bg-green-50/50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 bg-white/50 dark:bg-gray-800/50'
          } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <div className="p-3">
            <div className="flex items-center gap-2">
              {/* Ícone do documento */}
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>

              {/* Input do título */}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Aula 1 - Introdução à Programação"
                className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none text-gray-800 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 min-w-0 text-sm"
                required
                disabled={uploading}
              />

              {/* Área de upload + Botão de enviar (lado a lado) */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {/* Upload de ficheiro */}
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    id="file-input"
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    accept=".pdf,.docx,.pptx,.jpg,.png,.txt,.xlsx"
                    disabled={uploading}
                  />
                  
                  {file ? (
                    // Ficheiro selecionado
                    <div className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg px-2.5 py-1">
                      <span className="text-sm">{getFileIcon(file.type)}</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300 max-w-[80px] truncate">
                        {file.name}
                      </span>
                      <span className="text-[9px] text-gray-500 dark:text-gray-400">
                        {formatFileSize(file.size)}
                      </span>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition text-gray-500 dark:text-gray-400"
                      >
                        <XMarkIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    // Sem ficheiro - botão de anexo
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-dashed transition-all ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                    }`}>
                      <CloudArrowUpIcon className={`w-3.5 h-3.5 ${
                        isDragging ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'
                      }`} />
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {isDragging ? 'Solte aqui' : 'Anexar'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Botão de enviar (ícone apenas) */}
                <button
                  type="submit"
                  disabled={uploading || !file || !title}
                  className={`p-2 rounded-lg transition-all duration-200 flex items-center justify-center ${
                    uploading || !file || !title
                      ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg'
                  }`}
                  title="Enviar documento"
                >
                  {uploading ? (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <DocumentArrowUpIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Linha inferior: formatos suportados + mensagem de drag */}
            <div className="flex items-center gap-2 mt-1.5 ml-7">
              {!file && !isDragging && (
                <>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500">
                    PDF
                  </span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500">
                    DOCX
                  </span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500">
                    PPTX
                  </span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500">
                    Imagens
                  </span>
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500">
                    TXT
                  </span>
                </>
              )}
              
              {isDragging && (
                <span className="text-[10px] text-blue-600 dark:text-blue-400 animate-pulse">
                  📥 Solte o ficheiro aqui para anexar
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mensagem de feedback (compacta) */}
      {message && (
        <div className={`p-2 rounded-lg flex items-center gap-2 text-xs ${
          message.startsWith('✅') 
            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800' 
            : message.startsWith('❌')
            ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
            : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800'
        }`}>
          {message.startsWith('✅') && <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />}
          <span>{message}</span>
        </div>
      )}
    </form>
  );
};

export default DocumentUpload;