# 🎯 MISSION CONTROL - COORDINADOR DE AGENTES

## 📋 OBJETIVO PRINCIPAL
Crear un usuario funcional en el sistema Mission Control usando Convex Auth + Database + Frontend

## 👥 AGENTES ASIGNADOS

### 🤖 AGENTE 1: Convex Auth Specialist
**Responsabilidad:** Autenticación y flujo de login/signup
**Archivos clave:**
- `convex/auth.ts`
- `convex/auth.config.ts`
- `src/components/auth/`
- `src/hooks/useAuth.ts`

### 🤖 AGENTE 2: Database Specialist  
**Responsabilidad:** Esquema, seed data y usuarios iniciales
**Archivos clave:**
- `convex/schema.ts`
- `convex/seed.ts`
- `convex/users.ts` (crear si no existe)
- `convex/queries.ts`

### 🤖 AGENTE 3: Frontend Specialist
**Responsabilidad:** UI/UX para creación de usuarios
**Archivos clave:**
- `src/pages/Login.tsx`
- `src/pages/Signup.tsx`
- `src/components/UserCreationForm.tsx`
- `src/App.tsx`

## 📡 PROTOCOLO DE REPORTES

### Cada 30 segundos:
- Estado actual
- Bloqueos encontrados
- Necesidades de otros agentes

### Cada 1 minuto:
- Progreso % de cada agente
- Decisión sobre secuencia de acciones
- Ajustes de prioridad

## 🔄 SECUENCIA DE TRABAJO

```
FASE 1: Preparación (Paralelo)
├── Agente Auth: Verificar config auth.ts
├── Agente DB: Verificar schema + seed
└── Agente Frontend: Verificar páginas existentes

FASE 2: Core (Dependencias)
├── Agente DB: Crear función createUser (5 min)
├── Agente Auth: Implementar signIn/signUp (5 min)
└── Agente Frontend: Crear formularios (5 min)

FASE 3: Integración (Secuencial)
├── Agente DB: Seed con usuario demo
├── Agente Auth: Test credenciales
└── Agente Frontend: Test flujo completo

FASE 4: Verificación
└── Todos: Validar usuario funcional
```

## 📊 ESTADO ACTUAL

```
⏳ FASE 1: Preparación
   ⏳ Agente Auth: Pendiente reporte inicial
   ⏳ Agente DB: Pendiente reporte inicial
   ⏳ Agente Frontend: Pendiente reporte inicial
```

## 🚨 REGLAS DE SINCRONIZACIÓN

1. **NO modificar** los mismos archivos simultáneamente
2. **Reportar INMEDIATAMENTE** errores de Convex
3. **Esperar aprobación** antes de cambios en schema.ts
4. **Prioridad máxima:** Usuario demo funcional

## 📝 COMANDOS ÚTILES

```bash
# Verificar Convex
cd /root/.openclaw/workspace/openclaw-mission-control
npx convex dev &

# Verificar build
npm run build

# Test usuario
curl -X POST http://127.0.0.1:3210/api/auth/signUp
```

---
**Inicio Coordinación:** 2026-02-14 06:40 UTC
**Próximo Reporte:** 06:41 UTC
