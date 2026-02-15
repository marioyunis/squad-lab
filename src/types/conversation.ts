/**
 * Conversation Tracker - Tipos de datos para LiveFeed
 * Estilo Pokémon GBC - Zimplifai
 */

// Estado de una conversación
export type ConversationStatus = 'active' | 'paused' | 'completed' | 'pending';

// Prioridad de conversación
export type ConversationPriority = 'low' | 'medium' | 'high' | 'critical';

// Participante en una conversación
export interface Participant {
  id: string;
  name: string;
  avatar?: string;
  pokemonSprite?: string; // Referencia al sprite de Pokémon
}

// Reunión individual
export interface Meeting {
  id: string;
  title: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // en minutos
  participants: Participant[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
}

// Conversación (agrupa reuniones relacionadas)
export interface Conversation {
  id: string;
  title: string;
  description?: string;
  status: ConversationStatus;
  priority: ConversationPriority;
  meetings: Meeting[];
  participants: Participant[];
  createdAt: Date;
  updatedAt: Date;
  pokemonMascot?: string; // Sprite de Pokémon asociado
  tags: string[];
}

// Resumen para el LiveFeed
export interface ConversationSummary {
  id: string;
  title: string;
  status: ConversationStatus;
  meetingCount: number;
  lastMeetingDate?: Date;
  nextMeetingDate?: Date;
  pokemonMascot: string;
  progress: number; // 0-100
}

// Filtros para conversaciones
export interface ConversationFilters {
  status?: ConversationStatus[];
  priority?: ConversationPriority[];
  dateRange?: { start: Date; end: Date };
  participants?: string[];
  tags?: string[];
}
