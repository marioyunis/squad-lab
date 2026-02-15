# 🎮 LIVEFEED POKÉMON GBC - COORDINACIÓN DE AGENTES

## 📋 OBJETIVO PRINCIPAL
Crear un componente LiveFeed con estética Pokémon Game Boy Color que muestre reuniones organizadas por conversaciones, con sprites animados de estilo GBC.

---

## 👥 AGENTES ASIGNADOS

### 🎨 AGENTE 1: Sprite Artist
**Responsabilidad:** Crear sprites animados estilo Pokémon GBC
**Entregables:**
- Sprites de Pokémon en formato 32x32px (estilo GBC)
- Animaciones idle (2-4 frames)
- Paleta de colores limitada (8-16 colores por sprite)
- Formato: PNG con transparencia

**Archivos clave:**
- `public/sprites/pokemon/`
- `public/sprites/animations/`
- `public/sprites/palette-gbc.json`

---

### 💻 AGENTE 2: Frontend LiveFeed (UI)
**Responsabilidad:** Componente React del LiveFeed
**Entregables:**
- Componente `LiveFeed.tsx` con diseño GBC
- Estilos CSS con paleta de colores GBC
- Layout responsive tipo "caja de Game Boy"
- Integración con datos de reuniones

**Archivos clave:**
- `src/components/LiveFeed.tsx`
- `src/components/LiveFeed.css`
- `src/hooks/useLiveFeed.ts`

---

### 🧠 AGENTE 3: Conversation Tracker (Lógica)
**Responsabilidad:** Lógica de agrupación de reuniones por conversaciones
**Entregables:**
- Sistema de tracking de conversaciones
- Agrupación inteligente de reuniones relacionadas
- Estado de conversaciones (activa/pausada/completada)
- API/funciones para obtener datos estructurados

**Archivos clave:**
- `src/types/conversation.ts`
- `src/lib/conversationTracker.ts`
- `src/hooks/useConversations.ts`

---

### 📊 AGENTE 4: Kanban Coordinator (Tareas)
**Responsabilidad:** Gestión visual de tareas estilo Kanban
**Entregables:**
- Componente Kanban para reuniones
- Columnas: Pendiente → En Progreso → Completada
- Integración con Conversation Tracker
- Drag & drop opcional

**Archivos clave:**
- `src/components/KanbanBoard.tsx`
- `src/components/KanbanColumn.tsx`
- `src/components/KanbanCard.tsx`
- `src/types/kanban.ts`

---

## 🎨 ESPECIFICACIONES VISUALES ESTILO GBC

### Paleta de Colores GBC
```
Fondo verde clásico: #9BBC0F
Fondo verde oscuro: #8BAC0F
Verde medio: #306230
Verde oscuro: #0F380F
```

### Características GBC
- Resolución simulada: 160x144px (área de juego)
- Bordes de pixel nítidos (image-rendering: pixelated)
- Paleta limitada (máximo 4-8 colores por sprite)
- Estilo "retro pixel art"

---

## 📡 PROTOCOLO DE REPORTES

### Cada 1 minuto (a Mario):
```
REPORTE LIVEFEED - [HORA UTC]
================================
🎨 Sprite Artist: [XX%] - [Estado]
💻 Frontend: [XX%] - [Estado]
🧠 Conversation Tracker: [XX%] - [Estado]
📊 Kanban: [XX%] - [Estado]

INTEGRACIÓN: [Estado]
BLOQUEOS: [Lista o "Ninguno"]
SIGUIENTE PASO: [Acción]
```

### Reporte inmediato si:
- Bloqueo que afecta a otro agente
- Archivo necesita ser modificado por otro
- Error crítico encontrado

---

## 🔄 SECUENCIA DE TRABAJO

### FASE 1: Fundamentos (Paralelo - 10 min)
```
🎨 Sprite Artist
├── Crear estructura de carpetas
├── Definir paleta GBC
└── Crear primer sprite base

💻 Frontend LiveFeed
├── Crear componente base
├── Establecer layout GBC
└── Definir props del componente

🧠 Conversation Tracker
├── Definir tipos de datos
├── Crear estructura de conversaciones
└── Mock data inicial

📊 Kanban Coordinator
├── Crear tipos Kanban
├── Estructura de columnas
└── Diseño de tarjetas
```

### FASE 2: Desarrollo Core (Paralelo - 15 min)
```
🎨 Sprite Artist
├── Crear 3-4 sprites Pokémon
├── Animaciones idle (2 frames mínimo)
└── Exportar en formato correcto

💻 Frontend LiveFeed
├── Implementar diseño GBC completo
├── Integrar estilos CSS
└── Preparar para recibir datos

🧠 Conversation Tracker
├── Implementar lógica de agrupación
├── Funciones de filtrado
└── API mock para pruebas

📊 Kanban Coordinator
├── Componente KanbanBoard completo
├── Columnas funcionales
└── Tarjetas con datos de conversación
```

### FASE 3: Integración (Secuencial - 10 min)
```
1. 🧠 + 💻: Conectar datos a UI
2. 📊 + 🧠: Kanban con conversaciones reales
3. 🎨 + 💻: Sprites en el LiveFeed
4. Todos: Test de integración
```

### FASE 4: Verificación (5 min)
```
✅ Verificar calidad visual estilo GBC
✅ Verificar animaciones de sprites
✅ Verificar agrupación por conversaciones
✅ Verificar funcionalidad Kanban
✅ Test completo del flujo
```

---

## 🚨 REGLAS DE SINCRONIZACIÓN

1. **NO modificar** los mismos archivos simultáneamente
2. **Sprite Artist** tiene prioridad en `public/sprites/`
3. **Frontend** lidera la integración final
4. **Conversation Tracker** define los tipos de datos primero
5. **Kanban** espera los tipos del Conversation Tracker
6. Reportar INMEDIATAMENTE dependencias bloqueadas

---

## 📁 ESTRUCTURA DE ARCHIVOS

```
workspace/
├── src/
│   ├── components/
│   │   ├── LiveFeed.tsx          [💻 Frontend]
│   │   ├── LiveFeed.css          [💻 Frontend]
│   │   ├── KanbanBoard.tsx       [📊 Kanban]
│   │   ├── KanbanColumn.tsx      [📊 Kanban]
│   │   ├── KanbanCard.tsx        [📊 Kanban]
│   │   └── PokemonSprite.tsx     [💻 Frontend + 🎨]
│   ├── hooks/
│   │   ├── useLiveFeed.ts        [💻 Frontend]
│   │   ├── useConversations.ts   [🧠 Tracker]
│   │   └── useKanban.ts          [📊 Kanban]
│   ├── lib/
│   │   └── conversationTracker.ts [🧠 Tracker]
│   └── types/
│       ├── conversation.ts       [🧠 Tracker]
│       ├── kanban.ts             [📊 Kanban]
│       └── pokemon.ts            [🎨 Artist]
├── public/
│   └── sprites/
│       ├── pokemon/              [🎨 Artist]
│       ├── animations/           [🎨 Artist]
│       └── palette-gbc.json      [🎨 Artist]
└── coordinador_livefeed.json     [Este coordinador]
```

---

## 📝 COMANDOS ÚTILES

```bash
# Verificar estructura
find src -type f -name "*.ts*" | sort

# Verificar sprites
ls -la public/sprites/

# Build del proyecto
npm run build

# Test de desarrollo
npm run dev
```

---

**Inicio Coordinación:** 2026-02-14 07:07 UTC
**Próximo Reporte:** 07:08 UTC
**ETA Completación:** 07:35 UTC
