// Tipos para el sistema LiveFeed Isométrico
export interface Agent {
  id: string;
  name: string;
  type: 'subagent' | 'main' | 'system';
  status: 'idle' | 'working' | 'talking' | 'paused';
  // Coordenadas isométricas (en el plano del mundo)
  isoX: number;
  isoY: number;
  // Posición objetivo para movimiento suave
  targetIsoX?: number;
  targetIsoY?: number;
  conversationId?: string;
  sprite: string;
  // Dirección de movimiento (NE, NW, SE, SW)
  direction?: 'NE' | 'NW' | 'SE' | 'SW';
}

export interface Conversation {
  id: string;
  participants: string[];
  topic: string;
  // Centro isométrico
  centerIsoX: number;
  centerIsoY: number;
}

export interface LiveFeedProps {
  agents: Agent[];
  conversations: Conversation[];
  onAgentClick?: (agent: Agent) => void;
}

// Constantes para proyección isométrica
export const ISO_CONFIG = {
  TILE_WIDTH: 32,
  TILE_HEIGHT: 16,
  SCALE: 1,
  OFFSET_X: 200,
  OFFSET_Y: 100,
} as const;

// Convertir coordenadas isométricas a pantalla
export const isoToScreen = (isoX: number, isoY: number) => {
  const screenX = (isoX - isoY) * ISO_CONFIG.TILE_WIDTH / 2 + ISO_CONFIG.OFFSET_X;
  const screenY = (isoX + isoY) * ISO_CONFIG.TILE_HEIGHT / 2 + ISO_CONFIG.OFFSET_Y;
  return { screenX, screenY };
};

// Convertir coordenadas de pantalla a isométricas
export const screenToIso = (screenX: number, screenY: number) => {
  const adjustedX = screenX - ISO_CONFIG.OFFSET_X;
  const adjustedY = screenY - ISO_CONFIG.OFFSET_Y;
  const isoX = (adjustedX / (ISO_CONFIG.TILE_WIDTH / 2) + adjustedY / (ISO_CONFIG.TILE_HEIGHT / 2)) / 2;
  const isoY = (adjustedY / (ISO_CONFIG.TILE_HEIGHT / 2) - adjustedX / (ISO_CONFIG.TILE_WIDTH / 2)) / 2;
  return { isoX, isoY };
};

// Generar posición aleatoria isométrica
export const getRandomIsoPosition = (range: number = 10) => ({
  isoX: Math.random() * range - range / 2,
  isoY: Math.random() * range - range / 2,
});

// Calcular posición alrededor de un centro isométrico
export const getConversationIsoPosition = (
  centerIsoX: number,
  centerIsoY: number,
  index: number,
  total: number
) => {
  const angle = (index / total) * Math.PI * 2;
  const radius = 2 + (total > 4 ? 1 : 0);
  return {
    isoX: centerIsoX + Math.cos(angle) * radius,
    isoY: centerIsoY + Math.sin(angle) * radius,
  };
};

// Determinar dirección isométrica basada en el movimiento
export const getIsoDirection = (
  fromX: number,
  fromY: number,
  toX: number,
  toY: number
): 'NE' | 'NW' | 'SE' | 'SW' => {
  const dx = toX - fromX;
  const dy = toY - fromY;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'SE' : 'NW';
  } else {
    return dy > 0 ? 'SW' : 'NE';
  }
};
