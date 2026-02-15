/**
 * Conversation Tracker - Lógica de agrupación
 * Estilo Pokémon GBC - Zimplifai
 */

import { 
  Conversation, 
  Meeting, 
  ConversationSummary, 
  ConversationFilters,
  ConversationStatus 
} from '../types/conversation';

// Datos mock de ejemplo
export const mockConversations: Conversation[] = [
  {
    id: 'conv-001',
    title: 'Reunión de Estrategia Q1',
    description: 'Planificación trimestral',
    status: 'active',
    priority: 'high',
    meetings: [
      {
        id: 'meet-001',
        title: 'Kickoff Estrategia',
        startTime: new Date('2026-02-10T10:00:00'),
        duration: 60,
        participants: [{ id: 'p1', name: 'Mario', pokemonSprite: 'pikachu' }],
        status: 'completed'
      }
    ],
    participants: [{ id: 'p1', name: 'Mario', pokemonSprite: 'pikachu' }],
    createdAt: new Date('2026-02-01'),
    updatedAt: new Date('2026-02-10'),
    pokemonMascot: 'pikachu',
    tags: ['estrategia', 'q1']
  },
  {
    id: 'conv-002',
    title: 'Desarrollo LiveFeed',
    description: 'Proyecto Pokémon GBC',
    status: 'active',
    priority: 'critical',
    meetings: [
      {
        id: 'meet-002',
        title: 'Daily Standup',
        startTime: new Date('2026-02-14T07:00:00'),
        duration: 15,
        participants: [{ id: 'p2', name: 'Jonathan', pokemonSprite: 'charmander' }],
        status: 'in_progress'
      }
    ],
    participants: [{ id: 'p2', name: 'Jonathan', pokemonSprite: 'charmander' }],
    createdAt: new Date('2026-02-14'),
    updatedAt: new Date('2026-02-14'),
    pokemonMascot: 'charmander',
    tags: ['desarrollo', 'frontend']
  },
  {
    id: 'conv-003',
    title: 'Integración API',
    description: 'Conexión con backend',
    status: 'pending',
    priority: 'medium',
    meetings: [],
    participants: [{ id: 'p3', name: 'Equipo Dev', pokemonSprite: 'squirtle' }],
    createdAt: new Date('2026-02-13'),
    updatedAt: new Date('2026-02-13'),
    pokemonMascot: 'squirtle',
    tags: ['api', 'backend']
  },
  {
    id: 'conv-004',
    title: 'Diseño UI/UX',
    description: 'Mockups y prototipos',
    status: 'completed',
    priority: 'low',
    meetings: [
      {
        id: 'meet-003',
        title: 'Review Diseños',
        startTime: new Date('2026-02-12T14:00:00'),
        duration: 45,
        participants: [{ id: 'p4', name: 'Diseñador', pokemonSprite: 'bulbasaur' }],
        status: 'completed'
      }
    ],
    participants: [{ id: 'p4', name: 'Diseñador', pokemonSprite: 'bulbasaur' }],
    createdAt: new Date('2026-02-08'),
    updatedAt: new Date('2026-02-12'),
    pokemonMascot: 'bulbasaur',
    tags: ['diseño', 'ui']
  }
];

// Agrupar reuniones por conversación
export function groupMeetingsByConversation(meetings: Meeting[]): Map<string, Meeting[]> {
  const groups = new Map<string, Meeting[]>();
  
  meetings.forEach(meeting => {
    // Lógica de agrupación por tags similares o participantes comunes
    const key = meeting.participants.map(p => p.id).sort().join('-');
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(meeting);
  });
  
  return groups;
}

// Calcular progreso de una conversación
export function calculateProgress(conversation: Conversation): number {
  if (conversation.meetings.length === 0) return 0;
  
  const completed = conversation.meetings.filter(m => m.status === 'completed').length;
  return Math.round((completed / conversation.meetings.length) * 100);
}

// Crear resumen para LiveFeed
export function createConversationSummary(conversation: Conversation): ConversationSummary {
  const sortedMeetings = [...conversation.meetings].sort(
    (a, b) => a.startTime.getTime() - b.startTime.getTime()
  );
  
  return {
    id: conversation.id,
    title: conversation.title,
    status: conversation.status,
    meetingCount: conversation.meetings.length,
    lastMeetingDate: sortedMeetings[sortedMeetings.length - 1]?.startTime,
    nextMeetingDate: conversation.meetings.find(m => m.status === 'scheduled')?.startTime,
    pokemonMascot: conversation.pokemonMascot || 'pikachu',
    progress: calculateProgress(conversation)
  };
}

// Filtrar conversaciones
export function filterConversations(
  conversations: Conversation[],
  filters: ConversationFilters
): Conversation[] {
  return conversations.filter(conv => {
    if (filters.status && !filters.status.includes(conv.status)) return false;
    if (filters.priority && !filters.priority.includes(conv.priority)) return false;
    if (filters.tags && !filters.tags.some(tag => conv.tags.includes(tag))) return false;
    return true;
  });
}

// Obtener conversaciones por estado
export function getConversationsByStatus(
  conversations: Conversation[],
  status: ConversationStatus
): Conversation[] {
  return conversations.filter(c => c.status === status);
}

// Estadísticas
export function getConversationStats(conversations: Conversation[]) {
  return {
    total: conversations.length,
    active: conversations.filter(c => c.status === 'active').length,
    completed: conversations.filter(c => c.status === 'completed').length,
    pending: conversations.filter(c => c.status === 'pending').length,
    paused: conversations.filter(c => c.status === 'paused').length
  };
}
