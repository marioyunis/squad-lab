import { useState, useEffect, useCallback } from 'react';
import { Conversation, ConversationFilters, ConversationSummary } from '../types/conversation';
import { 
  mockConversations, 
  filterConversations, 
  createConversationSummary,
  getConversationStats 
} from '../lib/conversationTracker';

export function useConversations(initialFilters?: ConversationFilters) {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [filters, setFilters] = useState<ConversationFilters>(initialFilters || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Obtener conversaciones filtradas
  const filteredConversations = useCallback(() => {
    return filterConversations(conversations, filters);
  }, [conversations, filters]);

  // Obtener resúmenes para LiveFeed
  const getSummaries = useCallback((): ConversationSummary[] => {
    return filteredConversations().map(createConversationSummary);
  }, [filteredConversations]);

  // Estadísticas
  const stats = useCallback(() => {
    return getConversationStats(filteredConversations());
  }, [filteredConversations]);

  // Actualizar filtros
  const updateFilters = useCallback((newFilters: Partial<ConversationFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Refrescar datos (simulado)
  const refresh = useCallback(async () => {
    setLoading(true);
    // Simulación de llamada API
    await new Promise(resolve => setTimeout(resolve, 500));
    setConversations([...mockConversations]);
    setLoading(false);
  }, []);

  return {
    conversations: filteredConversations(),
    summaries: getSummaries(),
    stats: stats(),
    filters,
    loading,
    error,
    updateFilters,
    refresh,
    setConversations
  };
}
