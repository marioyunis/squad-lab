import { useState, useEffect, useCallback } from 'react';
import { ConversationSummary } from '../types/conversation';

interface LiveFeedState {
  summaries: ConversationSummary[];
  selectedId: string | null;
  isAnimating: boolean;
}

export function useLiveFeed() {
  const [state, setState] = useState<LiveFeedState>({
    summaries: [],
    selectedId: null,
    isAnimating: true
  });

  // Actualizar resúmenes
  const updateSummaries = useCallback((summaries: ConversationSummary[]) => {
    setState(prev => ({ ...prev, summaries }));
  }, []);

  // Seleccionar conversación
  const selectConversation = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, selectedId: id }));
  }, []);

  // Toggle animación
  const toggleAnimation = useCallback(() => {
    setState(prev => ({ ...prev, isAnimating: !prev.isAnimating }));
  }, []);

  // Obtener conversación seleccionada
  const selectedConversation = useCallback(() => {
    return state.summaries.find(s => s.id === state.selectedId);
  }, [state.summaries, state.selectedId]);

  // Contadores por estado
  const counts = useCallback(() => {
    return {
      active: state.summaries.filter(s => s.status === 'active').length,
      paused: state.summaries.filter(s => s.status === 'paused').length,
      completed: state.summaries.filter(s => s.status === 'completed').length,
      pending: state.summaries.filter(s => s.status === 'pending').length
    };
  }, [state.summaries]);

  return {
    ...state,
    updateSummaries,
    selectConversation,
    toggleAnimation,
    selectedConversation: selectedConversation(),
    counts: counts()
  };
}
