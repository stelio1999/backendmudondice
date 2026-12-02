// CAMINHO: frontend/src/components/ai/CommandInput.tsx
import React, { useState } from 'react';
import api from '../../services/api';
import { PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface CommandInputProps {
  onNewResponse: (message: string) => void;
  onTyping?: (isTyping: boolean) => void;
  onResponseComplete?: (response: string) => void;
}

const CommandInput: React.FC<CommandInputProps> = ({ 
  onNewResponse, 
  onTyping,
  onResponseComplete 
}) => {
  const [command, setCommand] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || loading) return;

    setLoading(true);
    if (onTyping) onTyping(true);

    // Adiciona a pergunta do usuário ao chat
    onNewResponse(`👤 ${command}`);

    try {
      const res = await api.post('/ai/command', { command });
      
      if (res.data && res.data.response) {
        if (onResponseComplete) {
          onResponseComplete(res.data.response);
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Falha na comunicação.';
      onNewResponse(`❌ Erro: ${errorMessage}`);
      if (onTyping) onTyping(false);
    } finally {
      setLoading(false);
      if (onTyping) onTyping(false);
      setCommand('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all duration-200">
        {/* Ícone da IA no início */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SparklesIcon className="h-5 w-5 text-blue-500 dark:text-blue-400" />
        </div>

        {/* Input do comando */}
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Envie uma mensagem para a Mudondice..."
          className="w-full pl-10 pr-14 py-3 bg-transparent border-0 focus:ring-0 focus:outline-none text-gray-800 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm"
          disabled={loading}
          autoFocus
        />

        {/* Botão de enviar (dentro do campo, à direita) */}
        <button
          type="submit"
          disabled={loading || !command.trim()}
          className={`absolute inset-y-0 right-1 flex items-center px-3 rounded-lg transition-all duration-200 ${
            loading || !command.trim()
              ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
              : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer'
          }`}
          title="Enviar mensagem"
        >
          {loading ? (
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <PaperAirplaneIcon className="h-5 w-5 rotate-45" />
          )}
        </button>
      </div>

      {/* Indicador de caracteres / dica (opcional) */}
      <div className="flex justify-between items-center mt-1.5 px-1">
        <span className="text-[10px] text-gray-400 dark:text-gray-500">
          {command.length > 0 ? `${command.length} caracteres` : 'Pressione Enter para enviar'}
        </span>
        {loading && (
          <span className="text-[10px] text-blue-500 dark:text-blue-400 animate-pulse">
            Processando...
          </span>
        )}
      </div>
    </form>
  );
};

export default CommandInput;