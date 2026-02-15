# 🎮 LiveFeed Isométrico Game Boy Color

Sistema LiveFeed isométrico ultra-detallado con arte ASCII y CSS avanzado, inspirado en la estética Game Boy Color.

## 📁 Archivos

| Archivo | Descripción |
|---------|-------------|
| `LiveFeedIsometric.tsx` | Componente principal React con lógica del grid y agentes |
| `LiveFeedIso.css` | Estilos CSS avanzados con transforms isométricos y animaciones |
| `spritesASCII.ts` | Definición de sprites ASCII para agentes y mobiliario |

## 🎨 Paleta Game Boy Color

```
#0f380f   (bg)     - Fondo oscuro
#306230   (shadow) - Sombra/Obstáculos
#8bac0f   (mid)    - Tono medio
#9bbc0f   (light)  - Luz/Destacado
```

## 🏗️ Características

### Grid Isométrico
- CSS Transform: `rotateX(60deg) rotateZ(-45deg)`
- Tiles de 60x30px
- Grid de 16x12 tiles
- Z-index dinámico basado en posición Y

### Agentes (11 sprites únicos)
1. Alpha - Clásico
2. Beta - Con casco
3. Gamma - Punk
4. Delta - Sonriente
5. Epsilon - Guerrero
6. Zeta - Estrella
7. Eta - Con gorra
8. Theta - Enmascarado
9. Iota - Dólar
10. Kappa - And
11. Lambda - Alerta

### Mobiliario
- Escritorios (rectos y en L)
- Sillas ergonómicas
- PCs y laptops
- Plantas decorativas
- Archiveros
- Mesa de reuniones
- Pizarra
- Rack de servidores

### Animaciones CSS
- `anim-idle` - Rebote sutil continuo
- `anim-walk-{direction}` - Movimiento direccional
- `anim-meeting` - Pulso de reunión
- `anim-working` - Tipeo
- `anim-talking` - Dialogo
- `anim-sleeping` - Zzz flotante

## 🚀 Uso

```tsx
import { LiveFeedIsometric } from './LiveFeedIsometric';

function App() {
  return (
    <div className="app">
      <LiveFeedIsometric />
    </div>
  );
}
```

## 📊 Estados de Agentes

| Estado | Descripción | Animación |
|--------|-------------|-----------|
| `idle` | Inactivo | Rebote sutil |
| `walking` | Caminando | Movimiento direccional |
| `meeting` | En reunión | Pulso con glow |
| `working` | Trabajando | Tipeo |
| `talking` | Hablando | Rebote rápido |
| `sleeping` | Durmiendo | Zzz flotante |

## 🎛️ Controles

- **Click en agente**: Selección
- **Hover en tile**: Resaltado
- **Mini mapa**: Vista general de posiciones

## 🧩 API de Componentes

### LiveFeedIsometric
Componente principal sin props. Gestiona todo el estado internamente.

### Hooks Adicionales

#### useAgentMovement
```tsx
const { moveTo } = useAgentMovement(agents, setAgents);
moveTo('agent_1', 5, 5);
```

#### useMeetingManager
```tsx
const { scheduleMeeting } = useMeetingManager(
  meetingZones, 
  setMeetingZones,
  agents,
  setAgents
);
scheduleMeeting('zone_1', 30); // 30 minutos
```

## 📐 Sistema de Coordenadas

```
     X →
   ┌─────────────────
 Y │  (0,0)  (1,0)  (2,0)
 ↓ │  (0,1)  (1,1)  (2,1)
   │  (0,2)  (1,2)  (2,2)
```

En perspectiva isométrica:
- X positivo = abajo-derecha
- Y positivo = abajo-izquierda

## ✨ Efectos Visuales

- Sombras dinámicas con blur
- Scanlines retro
- Glow de selección
- Indicadores de estado flotantes
- Conexiones entre agentes en reunión

## 🔧 Personalización

Editar variables CSS en `LiveFeedIso.css`:

```css
:root {
  --tile-width: 60px;
  --tile-height: 30px;
  --anim-speed-normal: 1s;
}
```

## 📱 Responsive

El grid escala automáticamente:
- Desktop: scale(0.8)
- Tablet: scale(0.6)
- Mobile: scale(0.4)
