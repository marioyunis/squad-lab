/**
 * LiveFeedIsometric.tsx
 * Sistema LiveFeed Isométrico estilo Game Boy Color
 * Componente principal con grid isométrico, agentes ASCII y animaciones
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import './LiveFeedIso.css';
import {
  AgentSprite,
  agentSprites,
  furnitureSprites,
  specialSprites,
  getSpriteById,
} from './spritesASCII';

// ==================== TIPOS ====================

export type AgentStatus = 'idle' | 'walking' | 'meeting' | 'working' | 'talking' | 'sleeping';
export type Direction = 'north' | 'south' | 'east' | 'west';

export interface Agent {
  id: string;
  name: string;
  sprite: AgentSprite;
  x: number;
  y: number;
  status: AgentStatus;
  direction: Direction;
  targetX?: number;
  targetY?: number;
  inMeeting?: boolean;
  lastActivity: Date;
}

export interface Furniture {
  id: string;
  sprite: AgentSprite;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
}

export interface MeetingZone {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  agentIds: string[];
}

// ==================== CONSTANTES ====================

const GRID_COLS = 16;
const GRID_ROWS = 12;
const TILE_WIDTH = 60;
const TILE_HEIGHT = 30;

// ==================== COMPONENTE PRINCIPAL ====================

export const LiveFeedIsometric: React.FC = () => {
  // Estados
  const [agents, setAgents] = useState<Agent[]>([]);
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [meetingZones, setMeetingZones] = useState<MeetingZone[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const animationFrameRef = useRef<number>();

  // ==================== INICIALIZACIÓN ====================

  useEffect(() => {
    initializeOffice();
    
    // Timer para actualizaciones periódicas
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      updateAgentStates();
    }, 1000);

    return () => {
      clearInterval(interval);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const initializeOffice = () => {
    // Crear agentes con sprites únicos
    const initialAgents: Agent[] = agentSprites.map((sprite, index) => {
      const x = 2 + (index % 4) * 3;
      const y = 2 + Math.floor(index / 4) * 2;
      
      return {
        id: `agent_${index}`,
        name: sprite.name,
        sprite,
        x,
        y,
        status: 'idle',
        direction: 'south',
        lastActivity: new Date(),
      };
    });

    // Crear mobiliario de oficina
    const initialFurniture: Furniture[] = [
      { id: 'desk_1', sprite: furnitureSprites[0], x: 1, y: 1, rotation: 0 },
      { id: 'desk_2', sprite: furnitureSprites[0], x: 4, y: 1, rotation: 0 },
      { id: 'desk_3', sprite: furnitureSprites[0], x: 7, y: 1, rotation: 0 },
      { id: 'desk_4', sprite: furnitureSprites[0], x: 10, y: 1, rotation: 0 },
      { id: 'desk_5', sprite: furnitureSprites[1], x: 1, y: 4, rotation: 90 },
      { id: 'desk_6', sprite: furnitureSprites[1], x: 5, y: 4, rotation: 90 },
      { id: 'desk_7', sprite: furnitureSprites[0], x: 1, y: 7, rotation: 0 },
      { id: 'desk_8', sprite: furnitureSprites[0], x: 4, y: 7, rotation: 0 },
      { id: 'chair_1', sprite: furnitureSprites[2], x: 2, y: 2, rotation: 0 },
      { id: 'chair_2', sprite: furnitureSprites[2], x: 5, y: 2, rotation: 0 },
      { id: 'chair_3', sprite: furnitureSprites[2], x: 8, y: 2, rotation: 0 },
      { id: 'chair_4', sprite: furnitureSprites[2], x: 11, y: 2, rotation: 0 },
      { id: 'chair_5', sprite: furnitureSprites[2], x: 2, y: 5, rotation: 0 },
      { id: 'chair_6', sprite: furnitureSprites[2], x: 6, y: 5, rotation: 0 },
      { id: 'chair_7', sprite: furnitureSprites[2], x: 2, y: 8, rotation: 0 },
      { id: 'chair_8', sprite: furnitureSprites[2], x: 5, y: 8, rotation: 0 },
      { id: 'pc_1', sprite: furnitureSprites[3], x: 1, y: 1, rotation: 0 },
      { id: 'pc_2', sprite: furnitureSprites[3], x: 4, y: 1, rotation: 0 },
      { id: 'pc_3', sprite: furnitureSprites[3], x: 7, y: 1, rotation: 0 },
      { id: 'laptop_1', sprite: furnitureSprites[4], x: 2, y: 5, rotation: 0 },
      { id: 'plant_1', sprite: furnitureSprites[5], x: 13, y: 2, rotation: 0 },
      { id: 'plant_2', sprite: furnitureSprites[5], x: 14, y: 7, rotation: 0 },
      { id: 'cabinet_1', sprite: furnitureSprites[6], x: 13, y: 4, rotation: 0 },
      { id: 'meeting_table', sprite: furnitureSprites[7], x: 9, y: 5, rotation: 0 },
      { id: 'whiteboard', sprite: furnitureSprites[8], x: 14, y: 5, rotation: 0 },
      { id: 'server', sprite: furnitureSprites[9], x: 13, y: 9, rotation: 0 },
    ];

    // Crear zonas de reunión
    const initialMeetingZones: MeetingZone[] = [
      {
        id: 'zone_1',
        x: 8,
        y: 4,
        width: 4,
        height: 3,
        name: 'Sala Alfa',
        agentIds: [],
      },
      {
        id: 'zone_2',
        x: 12,
        y: 1,
        width: 3,
        height: 3,
        name: 'Descanso',
        agentIds: [],
      },
    ];

    setAgents(initialAgents);
    setFurniture(initialFurniture);
    setMeetingZones(initialMeetingZones);
  };

  // ==================== ACTUALIZACIÓN DE ESTADOS ====================

  const updateAgentStates = useCallback(() => {
    setAgents((prevAgents) => {
      return prevAgents.map((agent) => {
        const updatedAgent = { ...agent };
        
        // Simular cambios de estado aleatorios
        const random = Math.random();
        
        if (agent.status === 'idle' && random < 0.1) {
          // 10% chance de empezar a caminar
          const directions: Direction[] = ['north', 'south', 'east', 'west'];
          updatedAgent.direction = directions[Math.floor(Math.random() * 4)];
          updatedAgent.status = 'walking';
          
          // Calcular nueva posición
          let newX = agent.x;
          let newY = agent.y;
          
          switch (updatedAgent.direction) {
            case 'north': newY = Math.max(0, newY - 1); break;
            case 'south': newY = Math.min(GRID_ROWS - 1, newY + 1); break;
            case 'east': newX = Math.min(GRID_COLS - 1, newX + 1); break;
            case 'west': newX = Math.max(0, newX - 1); break;
          }
          
          updatedAgent.targetX = newX;
          updatedAgent.targetY = newY;
        } else if (agent.status === 'walking') {
          // Completar movimiento
          if (agent.targetX !== undefined && agent.targetY !== undefined) {
            updatedAgent.x = agent.targetX;
            updatedAgent.y = agent.targetY;
          }
          
          // Cambiar a idle o working
          updatedAgent.status = Math.random() < 0.5 ? 'idle' : 'working';
          updatedAgent.targetX = undefined;
          updatedAgent.targetY = undefined;
        } else if (agent.status === 'working' && random < 0.05) {
          // 5% chance de volver a idle
          updatedAgent.status = 'idle';
        }
        
        updatedAgent.lastActivity = new Date();
        return updatedAgent;
      });
    });
  }, []);

  // ==================== ACCIONES ====================

  const startMeeting = useCallback((zoneId: string, agentIds: string[]) => {
    setMeetingZones((prev) =>
      prev.map((zone) =>
        zone.id === zoneId ? { ...zone, agentIds } : zone
      )
    );

    setAgents((prev) =>
      prev.map((agent) =>
        agentIds.includes(agent.id)
          ? { ...agent, status: 'meeting', inMeeting: true }
          : agent
      )
    );
  }, []);

  const endMeeting = useCallback((zoneId: string) => {
    setMeetingZones((prev) =>
      prev.map((zone) =>
        zone.id === zoneId ? { ...zone, agentIds: [] } : zone
      )
    );

    setAgents((prev) =>
      prev.map((agent) =>
        agent.inMeeting
          ? { ...agent, status: 'idle', inMeeting: false }
          : agent
      )
    );
  }, []);

  const moveAgentTo = useCallback((agentId: string, x: number, y: number) => {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === agentId
          ? {
              ...agent,
              targetX: x,
              targetY: y,
              status: 'walking',
              direction: calculateDirection(agent.x, agent.y, x, y),
            }
          : agent
      )
    );
  }, []);

  const calculateDirection = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number
  ): Direction => {
    const dx = toX - fromX;
    const dy = toY - fromY;
    
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? 'east' : 'west';
    }
    return dy > 0 ? 'south' : 'north';
  };

  // ==================== RENDERIZADO ====================

  const getAnimationClass = (agent: Agent): string => {
    switch (agent.status) {
      case 'idle':
        return 'anim-idle';
      case 'walking':
        return `anim-walk-${agent.direction}`;
      case 'meeting':
        return 'anim-meeting';
      case 'working':
        return 'anim-working';
      case 'talking':
        return 'anim-talking';
      case 'sleeping':
        return 'anim-sleeping';
      default:
        return 'anim-idle';
    }
  };

  const getTilePosition = (x: number, y: number) => ({
    left: x * TILE_WIDTH,
    top: y * TILE_HEIGHT,
  });

  // Calcular z-index basado en posición Y (para superposición correcta)
  const getZIndex = (y: number, x: number, base: number = 0): number => {
    return base + y * GRID_COLS + x;
  };

  // Renderizar tiles del suelo
  const renderTiles = useMemo(() => {
    const tiles = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const isMeetingZone = meetingZones.some(
          (zone) =>
            x >= zone.x &&
            x < zone.x + zone.width &&
            y >= zone.y &&
            y < zone.y + zone.height
        );

        const pos = getTilePosition(x, y);
        
        tiles.push(
          <div
            key={`tile-${x}-${y}`}
            className={`iso-tile ${isMeetingZone ? 'meeting' : 'walkable'}`}
            style={{
              ...pos,
              zIndex: getZIndex(y, x),
            }}
            data-x={x}
            data-y={y}
          />
        );
      }
    }
    return tiles;
  }, [meetingZones]);

  // Renderizar mobiliario
  const renderFurniture = useMemo(() => {
    return furniture.map((item) => {
      const pos = getTilePosition(item.x, item.y);
      const asciiLines = item.sprite.ascii;
      
      return (
        <div
          key={item.id}
          className="iso-entity furniture"
          style={{
            ...pos,
            zIndex: getZIndex(item.y, item.x, 100),
          }}
        >
          <div className="shadow-base" />
          <pre
            className={`ascii-sprite ${item.sprite.color}`}
            style={{
              transform: `rotate(${item.rotation}deg) rotateZ(45deg) rotateX(-60deg) scale(1.5)`,
            }}
          >
            {asciiLines.join('\n')}
          </pre>
          <div className="tooltip">{item.sprite.name}</div>
        </div>
      );
    });
  }, [furniture]);

  // Renderizar agentes
  const renderAgents = useMemo(() => {
    return agents.map((agent) => {
      const pos = getTilePosition(agent.x, agent.y);
      const isSelected = selectedAgent === agent.id;
      const animationClass = getAnimationClass(agent);
      
      return (
        <div
          key={agent.id}
          className={`iso-entity agent ${isSelected ? 'selected' : ''} status-${agent.status}`}
          style={{
            ...pos,
            zIndex: getZIndex(agent.y, agent.x, 200),
          }}
          onClick={() => setSelectedAgent(agent.id === selectedAgent ? null : agent.id)}
        >
          <div className="shadow-base" />
          
          {/* Indicador de estado */}
          {agent.status === 'meeting' && (
            <div className="status-indicator">★</div>
          )}
          {agent.status === 'working' && (
            <div className="status-indicator">⌨</div>
          )}
          {agent.status === 'talking' && (
            <div className="status-indicator">💬</div>
          )}
          
          {/* Sprite ASCII */}
          <pre
            className={`ascii-sprite ${agent.sprite.color} ${animationClass}`}
          >
            {agent.sprite.ascii.join('\n')}
          </pre>
          
          {/* Etiqueta de nombre */}
          <div className="entity-label">{agent.name}</div>
          
          {/* Tooltip con información */}
          <div className="tooltip">
            {agent.name} - {agent.status}
          </div>
        </div>
      );
    });
  }, [agents, selectedAgent]);

  // ==================== STATS ====================

  const stats = useMemo(() => {
    const total = agents.length;
    const working = agents.filter((a) => a.status === 'working').length;
    const meeting = agents.filter((a) => a.status === 'meeting').length;
    const walking = agents.filter((a) => a.status === 'walking').length;
    const idle = agents.filter((a) => a.status === 'idle').length;
    
    return { total, working, meeting, walking, idle };
  }, [agents, currentTime]);

  // ==================== JSX ====================

  return (
    <div className="livefeed-iso-container">
      {/* Barra de estado */}
      <div className="status-bar">
        <div className="status-item">
          <span>📊 LiveFeed Isométrico GBC</span>
        </div>
        <div className="status-item">
          <div className={`status-indicator-dot ${stats.working > 0 ? 'active' : ''}`} />
          <span>Trabajando: {stats.working}/{stats.total}</span>
        </div>
        <div className="status-item">
          <div className={`status-indicator-dot ${stats.meeting > 0 ? 'active' : ''}`} />
          <span>En reunión: {stats.meeting}/{stats.total}</span>
        </div>
        <div className="status-item">
          <div className={`status-indicator-dot ${stats.walking > 0 ? 'active' : ''}`} />
          <span>Caminando: {stats.walking}/{stats.total}</span>
        </div>
        <div className="status-item">
          <span>⏰ {currentTime.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Grid isométrico */}
      <div className="iso-grid">
        {renderTiles}
        {renderFurniture}
        {renderAgents}
      </div>

      {/* Mini mapa */}
      <div className="minimap">
        <div className="minimap-viewport">
          {agents.map((agent) => (
            <div
              key={`mini-${agent.id}`}
              className="minimap-agent"
              style={{
                left: (agent.x / GRID_COLS) * 100 + '%',
                top: (agent.y / GRID_ROWS) * 100 + '%',
                background:
                  agent.status === 'working'
                    ? '#9bbc0f'
                    : agent.status === 'meeting'
                    ? '#8bac0f'
                    : '#306230',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveFeedIsometric;

// ==================== HOOKS ADICIONALES ====================

export const useAgentMovement = (
  agents: Agent[],
  setAgents: React.Dispatch<React.SetStateAction<Agent[]>>
) => {
  const moveTo = useCallback(
    (agentId: string, targetX: number, targetY: number) => {
      setAgents((prev) =>
        prev.map((agent) => {
          if (agent.id !== agentId) return agent;
          
          const dx = targetX - agent.x;
          const dy = targetY - agent.y;
          const direction: Direction =
            Math.abs(dx) > Math.abs(dy)
              ? dx > 0
                ? 'east'
                : 'west'
              : dy > 0
              ? 'south'
              : 'north';
          
          return {
            ...agent,
            targetX,
            targetY,
            direction,
            status: 'walking' as AgentStatus,
          };
        })
      );
    },
    [setAgents]
  );

  return { moveTo };
};

export const useMeetingManager = (
  meetingZones: MeetingZone[],
  setMeetingZones: React.Dispatch<React.SetStateAction<MeetingZone[]>>,
  agents: Agent[],
  setAgents: React.Dispatch<React.SetStateAction<Agent[]>>
) => {
  const scheduleMeeting = useCallback(
    (zoneId: string, durationMinutes: number = 30) => {
      const zone = meetingZones.find((z) => z.id === zoneId);
      if (!zone) return;

      // Seleccionar agentes aleatorios para la reunión
      const availableAgents = agents.filter((a) => !a.inMeeting);
      const meetingSize = Math.min(
        4,
        Math.floor(Math.random() * availableAgents.length) + 1
      );
      const selectedAgents = availableAgents
        .slice(0, meetingSize)
        .map((a) => a.id);

      // Actualizar zona
      setMeetingZones((prev) =>
        prev.map((z) =>
          z.id === zoneId ? { ...z, agentIds: selectedAgents } : z
        )
      );

      // Actualizar agentes
      setAgents((prev) =>
        prev.map((agent) =>
          selectedAgents.includes(agent.id)
            ? {
                ...agent,
                status: 'meeting',
                inMeeting: true,
                x: zone.x + Math.floor(Math.random() * zone.width),
                y: zone.y + Math.floor(Math.random() * zone.height),
              }
            : agent
        )
      );

      // Terminar reunión después del tiempo
      setTimeout(() => {
        setMeetingZones((prev) =>
          prev.map((z) =>
            z.id === zoneId ? { ...z, agentIds: [] } : z
          )
        );
        setAgents((prev) =>
          prev.map((agent) =>
            selectedAgents.includes(agent.id)
              ? { ...agent, status: 'idle', inMeeting: false }
              : agent
          )
        );
      }, durationMinutes * 60 * 1000);
    },
    [meetingZones, agents, setMeetingZones, setAgents]
  );

  return { scheduleMeeting };
};

// ==================== COMPONENTES AUXILIARES ====================

export interface AgentCardProps {
  agent: Agent;
  onClick?: () => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick }) => {
  return (
    <div className="agent-card" onClick={onClick}>
      <pre className={`ascii-sprite ${agent.sprite.color}`}>
        {agent.sprite.ascii.join('\n')}
      </pre>
      <div className="agent-info">
        <h4>{agent.name}</h4>
        <span className={`status-badge ${agent.status}`}>{agent.status}</span>
      </div>
    </div>
  );
};

export interface MeetingZoneCardProps {
  zone: MeetingZone;
  onSchedule?: () => void;
}

export const MeetingZoneCard: React.FC<MeetingZoneCardProps> = ({
  zone,
  onSchedule,
}) => {
  return (
    <div className="meeting-zone-card">
      <h4>{zone.name}</h4>
      <p>Agentes: {zone.agentIds.length}</p>
      <button onClick={onSchedule}>Programar Reunión</button>
    </div>
  );
};
