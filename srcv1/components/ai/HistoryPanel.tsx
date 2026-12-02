// CAMINHO: frontend/src/components/ai/HistoryPanel.tsx
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { TrashIcon, ClockIcon, XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface HistoryItem {
  id: string;
  command: string;
  response: string;
  created_at: string;
}

interface HistoryPanelProps {
  onSelectHistory?: (command: string, response: string) => void;
  refreshTrigger?: number;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ onSelectHistory, refreshTrigger = 0 }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/ai/history');
      setHistory(res.data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Eliminar esta entrada do histórico?')) return;
    
    try {
      await api.delete(`/ai/history/${id}`);
      setHistory(prev => prev.filter(h => h.id !== id));
    } catch (error) {
      console.error('Erro ao eliminar:', error);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Limpar todo o histórico? Esta ação é irreversível.')) return;
    
    try {
      await api.delete('/ai/history');
      setHistory([]);
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
    }
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse p-3 rounded-lg bg-gray-100 dark:bg-gray-800/50">
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-2 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500 dark:text-gray-400">
        <ClockIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-xs">Nenhuma conversa ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Cabeçalho com botão limpar */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {history.length} conversa{history.length > 1 ? 's' : ''}
        </span>
        <div className="flex gap-1">
          <button
            onClick={fetchHistory}
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition text-gray-500 dark:text-gray-400"
            title="Atualizar"
          >
            <ArrowPathIcon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleClearAll}
            className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition text-red-500"
            title="Limpar tudo"
          >
            <TrashIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Lista de histórico */}
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
        {history.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              setExpandedId(expandedId === item.id ? null : item.id);
              if (onSelectHistory) onSelectHistory(item.command, item.response);
            }}
            className="group p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                  {item.command}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 flex items-center gap-1">
                  <ClockIcon className="w-2.5 h-2.5" />
                  {formatDate(item.created_at)}
                </p>
              </div>
              <button
                onClick={(e) => handleDelete(item.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 transition text-red-500"
                title="Eliminar"
              >
                <XMarkIcon className="w-3 h-3" />
              </button>
            </div>

            {/* Resposta expandida */}
            {expandedId === item.id && (
              <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 line-clamp-4 whitespace-pre-wrap">
                  {item.response.substring(0, 200)}...
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPanel;