import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { ChevronDownIcon, ChevronUpIcon, TrashIcon } from '@heroicons/react/24/outline';

export interface HistoryItem {
  id: string;
  command: string;
  response: string;
  created_at: string;
  conversation_id?: string | null;
}

interface HistoryPanelProps {
  activeConversationId: string | null;
  onOpen: (conversationId: string, items: HistoryItem[], index?: number) => void;
  onRemoved?: (conversationId: string) => void;
  refreshTrigger?: number;
}

const HistoryPanel = ({ activeConversationId, onOpen, onRemoved, refreshTrigger = 0 }: HistoryPanelProps) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    api
      .get('/ai/history')
      .then((res) => active && setHistory(res.data))
      .catch((error) => {
        console.error('Erro ao carregar histórico:', error);
        if (active) setFailed(true);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [refreshTrigger, retry]);

  // Agrupa por conversa: título = primeiro comando; mais recente primeiro
  const groups = useMemo(() => {
    const map = new Map<string, HistoryItem[]>();
    for (const item of history) {
      const key = item.conversation_id || item.id;
      map.set(key, [...(map.get(key) || []), item]);
    }
    return [...map.entries()]
      .map(([id, items]) => {
        const sorted = [...items].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
        return { id, items: sorted, last: Date.parse(sorted[sorted.length - 1].created_at) };
      })
      .sort((a, b) => b.last - a.last);
  }, [history]);

  const remove = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Eliminar esta conversa do histórico?')) return;
    try {
      await api.delete(`/ai/conversations/${id}`);
      setHistory((prev) => prev.filter((h) => (h.conversation_id || h.id) !== id));
      onRemoved?.(id);
    } catch (error) {
      console.error('Erro ao eliminar:', error);
    }
  };

  const clearAll = async () => {
    if (!confirm('Limpar todo o histórico? Esta ação não pode ser desfeita.')) return;
    try {
      await api.delete('/ai/history');
      setHistory([]);
      if (activeConversationId) onRemoved?.(activeConversationId);
    } catch (error) {
      console.error('Erro ao limpar histórico:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-9 animate-pulse rounded-xl bg-surface-2" />
        ))}
      </div>
    );
  }

  if (failed) {
    return (
      <div className="px-2 py-6 text-sm text-muted">
        Não foi possível carregar o histórico.{' '}
        <button onClick={() => setRetry((n) => n + 1)} className="underline hover:text-fg">
          Tentar de novo
        </button>
      </div>
    );
  }

  if (groups.length === 0) {
    return <p className="px-2 py-6 text-sm text-muted">As suas conversas aparecerão aqui.</p>;
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between px-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">Recentes</span>
        <button onClick={clearAll} className="text-xs text-muted transition hover:text-red-600">
          Limpar
        </button>
      </div>
      <ul>
        {groups.map((group) => {
          const isActive = group.id === activeConversationId;
          const subs = group.items.slice(1);
          const canFold = isActive && subs.length > 0;
          const expanded = canFold && !collapsed.has(group.id);
          return (
            <li key={group.id}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => onOpen(group.id, group.items)}
                onKeyDown={(e) => e.key === 'Enter' && onOpen(group.id, group.items)}
                className={`group flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-surface-2 ${
                  isActive ? 'bg-surface-2' : ''
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-sm">{group.items[0].command}</span>
                {canFold && (
                  <button
                    onClick={(e) => toggle(group.id, e)}
                    className="shrink-0 text-muted transition hover:text-fg"
                    aria-label={expanded ? 'Recolher mensagens da conversa' : 'Expandir mensagens da conversa'}
                    aria-expanded={expanded}
                  >
                    {expanded ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                  </button>
                )}
                <button
                  onClick={(e) => remove(group.id, e)}
                  className="shrink-0 text-muted opacity-0 transition hover:text-red-600 group-hover:opacity-100"
                  aria-label="Eliminar conversa"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>

              {expanded && (
                <ul className="mb-1 ml-5 pl-4">
                  {subs.map((item, i) => (
                    <li key={item.id} className="relative">
                      {/* linha vertical que liga todas as subconversas */}
                      <span
                        aria-hidden
                        className={`absolute -left-4 top-0 w-px bg-[var(--muted)] opacity-40 ${
                          i === subs.length - 1 ? 'h-1/2' : 'h-full'
                        }`}
                      />
                      {/* ramo horizontal até ao texto */}
                      <span aria-hidden className="absolute -left-4 top-1/2 h-px w-3 bg-[var(--muted)] opacity-40" />
                      <button
                        onClick={() => onOpen(group.id, group.items, i + 1)}
                        className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-xs text-muted transition hover:bg-surface-2 hover:text-fg"
                      >
                        {item.command}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default HistoryPanel;
