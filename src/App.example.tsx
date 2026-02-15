import React from 'react';
import { LiveFeed, useLiveFeedDemo } from './components/LiveFeed';

/**
 * EJEMPLO DE USO DEL COMPONENTE LIVEFEED ISOMÉTRICO
 * 
 * Este componente renderiza un panel de Mission Control con:
 * - Vista ISOMÉTRICA 3/4 (45°)
 * - Grid de tiles isométricos
 * - Sprites con 4 direcciones (NE, NW, SE, SW)
 * - Sombras proyectadas en perspectiva
 * - Ordenamiento por profundidad (z-index dinámico)
 * - Paleta de colores Game Boy Color
 */

const App: React.FC = () => {
  const { agents, conversations } = useLiveFeedDemo();

  const handleAgentClick = (agent: any) => {
    console.log('Agente clickeado:', agent);
    console.log('Dirección:', agent.direction);
    console.log('Posición isométrica:', agent.isoX, agent.isoY);
  };

  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#1a1a2e',
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <LiveFeed
        agents={agents}
        conversations={conversations}
        onAgentClick={handleAgentClick}
      />
    </div>
  );
};

export default App;
