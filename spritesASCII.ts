// spritesASCII.ts - Definición de sprites ASCII para agentes y mobiliario
// Paleta GBC: #0f380f (bg), #306230 (shadow), #8bac0f (mid), #9bbc0f (light)

export interface AgentSprite {
  id: string;
  name: string;
  ascii: string[];
  width: number;
  height: number;
  type: 'agent' | 'furniture';
  color: 'light' | 'mid' | 'shadow';
}

// ==================== AGENTES (11 total) ====================

export const agentSprites: AgentSprite[] = [
  {
    id: 'agent_01',
    name: 'Alpha',
    ascii: [
      '  ___  ',
      ' /   \\ ',
      '| o o |',
      '|  >  |',
      ' \\___/ ',
      '   ||  ',
      '  / \\  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'light',
  },
  {
    id: 'agent_02',
    name: 'Beta',
    ascii: [
      '  ___  ',
      ' /===\\ ',
      '|o   o|',
      '|  -  |',
      ' \\===/ ',
      '  /|\\  ',
      ' / | \\ ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'mid',
  },
  {
    id: 'agent_03',
    name: 'Gamma',
    ascii: [
      '  ___  ',
      ' /###\\ ',
      '|^   ^|',
      '|  o  |',
      ' \\###/ ',
      '  |||  ',
      '  d b  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'light',
  },
  {
    id: 'agent_04',
    name: 'Delta',
    ascii: [
      ' _____ ',
      '/     \\',
      '|o   o|',
      '|  ~  |',
      '\\_____/',
      '  |||  ',
      ' d   b ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'mid',
  },
  {
    id: 'agent_05',
    name: 'Epsilon',
    ascii: [
      '  ___  ',
      ' /@ @\\ ',
      '| >   |',
      '|  ^  |',
      ' \\___/ ',
      '  /|\\  ',
      ' d | b ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'shadow',
  },
  {
    id: 'agent_06',
    name: 'Zeta',
    ascii: [
      '  ___  ',
      ' /* *\\ ',
      '|o   o|',
      '|  w  |',
      ' \\___/ ',
      '   ||  ',
      '  d b  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'light',
  },
  {
    id: 'agent_07',
    name: 'Eta',
    ascii: [
      '  ___  ',
      ' /---\\ ',
      '|o   o|',
      '|  U  |',
      ' \\___/ ',
      '  |||  ',
      '  d b  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'mid',
  },
  {
    id: 'agent_08',
    name: 'Theta',
    ascii: [
      '  ___  ',
      ' /%%%\\ ',
      '|^   ^|',
      '|  O  |',
      ' \\___/ ',
      '  /|\\  ',
      ' / | \\ ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'shadow',
  },
  {
    id: 'agent_09',
    name: 'Iota',
    ascii: [
      ' _____ ',
      '/ $ $ \\',
      '|o   o|',
      '|  >  |',
      '\\_____/',
      '  |||  ',
      '  d b  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'light',
  },
  {
    id: 'agent_10',
    name: 'Kappa',
    ascii: [
      '  ___  ',
      ' /&&&\\ ',
      '|o   o|',
      '|  -  |',
      ' \\___/ ',
      '   ||  ',
      '  d b  ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'mid',
  },
  {
    id: 'agent_11',
    name: 'Lambda',
    ascii: [
      ' _____ ',
      '/ !!! \\',
      '|^   ^|',
      '|  o  |',
      '\\_____/',
      '  /|\\  ',
      ' / | \\ ',
    ],
    width: 7,
    height: 7,
    type: 'agent',
    color: 'shadow',
  },
];

// ==================== MOBILIARIO ====================

export const furnitureSprites: AgentSprite[] = [
  {
    id: 'desk_01',
    name: 'Escritorio',
    ascii: [
      '┌───────┐',
      '│       │',
      '│       │',
      '└───────┘',
      ' │     │ ',
      ' │     │ ',
      '─┘     └─',
    ],
    width: 9,
    height: 7,
    type: 'furniture',
    color: 'mid',
  },
  {
    id: 'desk_02',
    name: 'Escritorio L',
    ascii: [
      '┌────────┐',
      '│        │',
      '│        │',
      '└────┬───┘',
      '     │   ',
      '     │   ',
      '     └───',
    ],
    width: 10,
    height: 7,
    type: 'furniture',
    color: 'mid',
  },
  {
    id: 'chair_01',
    name: 'Silla',
    ascii: [
      '  ┌─┐  ',
      '  │ │  ',
      '  │ │  ',
      '┌─┘ └─┐',
      '│     │',
      '└─────┘',
    ],
    width: 7,
    height: 6,
    type: 'furniture',
    color: 'shadow',
  },
  {
    id: 'computer_01',
    name: 'PC',
    ascii: [
      '┌────┐',
      '│    │',
      '└────┘',
      '  ││  ',
      '┌───┐',
      '│   │',
      '└───┘',
    ],
    width: 6,
    height: 7,
    type: 'furniture',
    color: 'light',
  },
  {
    id: 'computer_02',
    name: 'Laptop',
    ascii: [
      '┌──────┐',
      '│      │',
      '│      │',
      '└──────┘',
    ],
    width: 8,
    height: 4,
    type: 'furniture',
    color: 'light',
  },
  {
    id: 'plant_01',
    name: 'Planta',
    ascii: [
      '  \\|/  ',
      ' --*-- ',
      '  /|\\  ',
      '   |   ',
      '  ┌┴┐  ',
      '  │ │  ',
      '  └──┘  ',
    ],
    width: 7,
    height: 7,
    type: 'furniture',
    color: 'mid',
  },
  {
    id: 'cabinet_01',
    name: 'Archivero',
    ascii: [
      '┌──────┐',
      '│ ┌┐┌┐ │',
      '│ └┘└┘ │',
      '│ ┌┐┌┐ │',
      '│ └┘└┘ │',
      '└──────┘',
    ],
    width: 8,
    height: 6,
    type: 'furniture',
    color: 'shadow',
  },
  {
    id: 'table_01',
    name: 'Mesa Reunión',
    ascii: [
      '┌──────────┐',
      '│          │',
      '│          │',
      '│          │',
      '└──────────┘',
    ],
    width: 12,
    height: 5,
    type: 'furniture',
    color: 'mid',
  },
  {
    id: 'whiteboard_01',
    name: 'Pizarra',
    ascii: [
      '┌──────────┐',
      '│ ~~~~     │',
      '│ ||||     │',
      '│ ====     │',
      '└──────────┘',
      '     │     ',
    ],
    width: 12,
    height: 6,
    type: 'furniture',
    color: 'light',
  },
  {
    id: 'server_01',
    name: 'Servidor',
    ascii: [
      '┌──────┐',
      '│ [==] │',
      '│ [==] │',
      '│ [==] │',
      '│ [==] │',
      '└──────┘',
    ],
    width: 8,
    height: 6,
    type: 'furniture',
    color: 'shadow',
  },
];

// ==================== SPRITES ESPECIALES ====================

export const specialSprites: Record<string, AgentSprite> = {
  meetingGlow: {
    id: 'meeting_glow',
    name: 'Meeting Glow',
    ascii: [
      '  *   *  ',
      '*   *   *',
      '  *   *  ',
      '*   *   *',
      '  *   *  ',
    ],
    width: 9,
    height: 5,
    type: 'furniture',
    color: 'light',
  },
  cursor: {
    id: 'cursor',
    name: 'Cursor',
    ascii: ['▸'],
    width: 1,
    height: 1,
    type: 'furniture',
    color: 'light',
  },
  coffee: {
    id: 'coffee',
    name: 'Café',
    ascii: [
      '  ) )  ',
      ' ( (   ',
      '  ) )  ',
      ' |___| ',
    ],
    width: 6,
    height: 4,
    type: 'furniture',
    color: 'light',
  },
  phone: {
    id: 'phone',
    name: 'Teléfono',
    ascii: [
      '┌───┐',
      '│   │',
      '│   │',
      '└───┘',
    ],
    width: 5,
    height: 4,
    type: 'furniture',
    color: 'mid',
  },
};

// ==================== EXPORTACIONES ====================

export const allSprites = [...agentSprites, ...furnitureSprites];

export const getSpriteById = (id: string): AgentSprite | undefined => {
  return allSprites.find((s) => s.id === id) || specialSprites[id];
};

export const getRandomAgentSprite = (): AgentSprite => {
  return agentSprites[Math.floor(Math.random() * agentSprites.length)];
};

export const getRandomFurnitureSprite = (): AgentSprite => {
  return furnitureSprites[Math.floor(Math.random() * furnitureSprites.length)];
};
