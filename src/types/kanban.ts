/**
 * Kanban Types - Estilo Pokémon GBC
 * Zimplifai
 */

import { Conversation, ConversationStatus } from './conversation';

// Columna del Kanban
export interface KanbanColumn {
  id: string;
  title: string;
  status: ConversationStatus;
  conversations: KanbanCard[];
  color: string; // Color GBC
  order: number;
}

// Tarjeta del Kanban
export interface KanbanCard {
  id: string;
  conversationId: string;
  title: string;
  description?: string;
  meetingCount: number;
  progress: number; // 0-100
  pokemonMascot: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
  lastUpdated: Date;
}

// Acciones permitidas
export type KanbanAction = 
  | { type: 'MOVE_CARD'; cardId: string; fromColumn: string; toColumn: string }
  | { type: 'ADD_CARD'; card: KanbanCard; columnId: string }
  | { type: 'REMOVE_CARD'; cardId: string; columnId: string }
  | { type: 'UPDATE_CARD'; cardId: string; updates: Partial<KanbanCard> };

// Configuración del board
export interface KanbanConfig {
  columns: KanbanColumn[];
  allowDragDrop: boolean;
  showProgress: boolean;
  showPokemon: boolean;
}
