import { useState, useCallback } from 'react';
import { KanbanCard, KanbanColumn, KanbanAction } from '../types/kanban';
import { ConversationStatus } from '../types/conversation';

// Configuración inicial de columnas con colores GBC
const initialColumns: KanbanColumn[] = [
  {
    id: 'pending',
    title: 'PENDIENTE',
    status: 'pending',
    conversations: [],
    color: '#8BAC0F', // midLight
    order: 0
  },
  {
    id: 'active',
    title: 'ACTIVA',
    status: 'active',
    conversations: [],
    color: '#9BBC0F', // light
    order: 1
  },
  {
    id: 'paused',
    title: 'PAUSADA',
    status: 'paused',
    conversations: [],
    color: '#306230', // midDark
    order: 2
  },
  {
    id: 'completed',
    title: 'COMPLETADA',
    status: 'completed',
    conversations: [],
    color: '#0F380F', // dark
    order: 3
  }
];

export function useKanban() {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [draggingCard, setDraggingCard] = useState<string | null>(null);

  // Agregar tarjeta a columna
  const addCard = useCallback((card: KanbanCard, columnId: string) => {
    setColumns(prev => prev.map(col => {
      if (col.id === columnId) {
        return { ...col, conversations: [...col.conversations, card] };
      }
      return col;
    }));
  }, []);

  // Mover tarjeta entre columnas
  const moveCard = useCallback((cardId: string, fromColumnId: string, toColumnId: string) => {
    setColumns(prev => {
      const card = prev.find(c => c.id === fromColumnId)?.conversations.find(c => c.id === cardId);
      if (!card) return prev;

      return prev.map(col => {
        if (col.id === fromColumnId) {
          return { ...col, conversations: col.conversations.filter(c => c.id !== cardId) };
        }
        if (col.id === toColumnId) {
          return { ...col, conversations: [...col.conversations, card] };
        }
        return col;
      });
    });
  }, []);

  // Eliminar tarjeta
  const removeCard = useCallback((cardId: string, columnId: string) => {
    setColumns(prev => prev.map(col => {
      if (col.id === columnId) {
        return { ...col, conversations: col.conversations.filter(c => c.id !== cardId) };
      }
      return col;
    }));
  }, []);

  // Actualizar tarjeta
  const updateCard = useCallback((cardId: string, updates: Partial<KanbanCard>) => {
    setColumns(prev => prev.map(col => ({
      ...col,
      conversations: col.conversations.map(card => 
        card.id === cardId ? { ...card, ...updates } : card
      )
    })));
  }, []);

  // Limpiar todas las tarjetas
  const clearAll = useCallback(() => {
    setColumns(prev => prev.map(col => ({ ...col, conversations: [] })));
  }, []);

  // Iniciar drag
  const startDrag = useCallback((cardId: string) => {
    setDraggingCard(cardId);
  }, []);

  // Finalizar drag
  const endDrag = useCallback(() => {
    setDraggingCard(null);
  }, []);

  // Contar total de tarjetas
  const totalCards = columns.reduce((sum, col) => sum + col.conversations.length, 0);

  return {
    columns,
    draggingCard,
    addCard,
    moveCard,
    removeCard,
    updateCard,
    clearAll,
    startDrag,
    endDrag,
    totalCards
  };
}
