#!/usr/bin/env python3
"""
UX V2 - Tema Hi-Tech Mejorado
Mejor contraste + Estilo futurista/cyberpunk
"""

import json
import time
import subprocess
from datetime import datetime
import os

WORKSPACE = "/root/.openclaw/workspace/openclaw-mission-control"
CHAT_LOG = f"{WORKSPACE}/public/agent-chat.log"

def log_chat(emoji, name, message, msg_type="chat"):
    entry = {
        "timestamp": datetime.now().isoformat(),
        "emoji": emoji,
        "agentName": name,
        "message": message,
        "type": msg_type
    }
    with open(CHAT_LOG, "a") as f:
        f.write(json.dumps(entry) + "\n")
        f.flush()
    print(f"{emoji} {name}: {message}")

def ux_hitech_v2():
    """Don crea tema Hi-Tech V2"""
    
    os.chdir(WORKSPACE)
    
    log_chat("🎨", "Don (UX Lead)", "🎬 V2: CREANDO TEMA HI-TECH PREMIUM", "review")
    
    # Feedback del usuario
    log_chat("📋", "Don", "Feedback recibido:", "review")
    log_chat("❌", "Don", "1. Letras oscuras en fondo oscuro = MALO", "issue")
    log_chat("❌", "Don", "2. Necesita ser más HI-TECH", "issue")
    log_chat("💡", "Don", "Solución: Tema Cyberpunk/Neón", "solution")
    
    time.sleep(2)
    
    # Nuevo CSS Hi-Tech
    log_chat("🛠️", "Don", "🛠️  Creando CSS Hi-Tech V2...", "work")
    
    css_hitech = """
/* ============================================
   MODO OSCURO HI-TECH V2 - Don UX
   Cyberpunk / Neón / Futurista
   ============================================ */

body.dark {
  /* PALETA HI-TECH NEON */
  --ht-bg-primary: #050505;
  --ht-bg-secondary: #0a0a0f;
  --ht-bg-card: #111118;
  --ht-bg-hover: #1a1a25;
  
  /* TEXTO ALTO CONTRASTE */
  --ht-text-primary: #ffffff;
  --ht-text-secondary: #a0a0b0;
  --ht-text-muted: #606070;
  --ht-text-bright: #e0e0ff;
  
  /* COLORES NEON */
  --ht-cyan: #00f5ff;
  --ht-magenta: #ff00ff;
  --ht-lime: #39ff14;
  --ht-orange: #ff9500;
  --ht-purple: #b829dd;
  
  /* BORDES BRILLANTES */
  --ht-border: #2a2a3a;
  --ht-border-glow: #00f5ff;
  --ht-border-subtle: #1a1a25;
  
  /* GLOW EFECTOS */
  --ht-glow-cyan: 0 0 10px rgba(0, 245, 255, 0.5);
  --ht-glow-magenta: 0 0 10px rgba(255, 0, 255, 0.5);
}

/* ========== BASE ========== */
body.dark {
  background: var(--ht-bg-primary) !important;
  color: var(--ht-text-primary) !important;
  font-family: 'Segoe UI', system-ui, sans-serif;
}

/* ========== HEADER HI-TECH ========== */
body.dark header,
body.dark .header {
  background: linear-gradient(180deg, var(--ht-bg-secondary) 0%, var(--ht-bg-primary) 100%) !important;
  border-bottom: 1px solid var(--ht-border) !important;
  box-shadow: 0 2px 20px rgba(0, 245, 255, 0.1) !important;
}

body.dark header h1,
body.dark .header h1 {
  color: var(--ht-cyan) !important;
  text-shadow: 0 0 10px rgba(0, 245, 255, 0.5) !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
}

/* ========== SIDEBARS ========== */
body.dark .sidebar,
body.dark [class*="sidebar"] {
  background: var(--ht-bg-secondary) !important;
  border-right: 1px solid var(--ht-border) !important;
}

/* ========== CARDS / TAREAS ========== */
body.dark .card,
body.dark [class*="card"],
body.dark [class*="task"] {
  background: var(--ht-bg-card) !important;
  border: 1px solid var(--ht-border) !important;
  border-radius: 8px !important;
  color: var(--ht-text-primary) !important;
  transition: all 0.3s ease !important;
}

body.dark .card:hover,
body.dark [class*="card"]:hover {
  border-color: var(--ht-cyan) !important;
  box-shadow: var(--ht-glow-cyan) !important;
  transform: translateY(-2px) !important;
}

/* ========== TEXTO ========== */
body.dark h1, 
body.dark h2, 
body.dark h3,
body.dark h4 {
  color: var(--ht-text-primary) !important;
  font-weight: 600 !important;
}

body.dark p,
body.dark span:not([class*="emoji"]) {
  color: var(--ht-text-secondary) !important;
  line-height: 1.6 !important;
}

body.dark .text-muted,
body.dark [class*="muted"] {
  color: var(--ht-text-muted) !important;
}

/* ========== BOTONES HI-TECH ========== */
body.dark button:not(.theme-toggle),
body.dark .btn {
  background: var(--ht-bg-hover) !important;
  border: 1px solid var(--ht-border) !important;
  color: var(--ht-text-primary) !important;
  border-radius: 6px !important;
  padding: 8px 16px !important;
  font-weight: 500 !important;
  transition: all 0.2s ease !important;
  text-transform: uppercase !important;
  font-size: 12px !important;
  letter-spacing: 0.5px !important;
}

body.dark button:hover:not(.theme-toggle),
body.dark .btn:hover {
  background: var(--ht-cyan) !important;
  color: #000 !important;
  border-color: var(--ht-cyan) !important;
  box-shadow: var(--ht-glow-cyan) !important;
}

/* ========== BOTONES ACCIÓN ESPECIALES ========== */
body.dark button[class*="primary"],
body.dark .btn-primary {
  background: linear-gradient(135deg, var(--ht-cyan), var(--ht-purple)) !important;
  border: none !important;
  color: #000 !important;
  font-weight: 700 !important;
}

body.dark button[class*="danger"],
body.dark .btn-danger {
  background: rgba(255, 0, 80, 0.2) !important;
  border-color: #ff0050 !important;
  color: #ff4080 !important;
}

/* ========== INPUTS ========== */
body.dark input,
body.dark textarea,
body.dark select {
  background: var(--ht-bg-primary) !important;
  border: 1px solid var(--ht-border) !important;
  color: var(--ht-text-primary) !important;
  border-radius: 6px !important;
  padding: 10px 14px !important;
}

body.dark input:focus,
body.dark textarea:focus {
  outline: none !important;
  border-color: var(--ht-cyan) !important;
  box-shadow: 0 0 0 3px rgba(0, 245, 255, 0.1) !important;
}

/* ========== SCROLLBAR HI-TECH ========== */
body.dark ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

body.dark ::-webkit-scrollbar-track {
  background: var(--ht-bg-secondary);
  border-radius: 4px;
}

body.dark ::-webkit-scrollbar-thumb {
  background: var(--ht-border);
  border-radius: 4px;
}

body.dark ::-webkit-scrollbar-thumb:hover {
  background: var(--ht-cyan);
  box-shadow: var(--ht-glow-cyan);
}

/* ========== AGENTES / AVATARES ========== */
body.dark [class*="agent"] {
  border-left: 3px solid var(--ht-cyan) !important;
}

body.dark [class*="agent"]:hover {
  background: var(--ht-bg-hover) !important;
  border-left-color: var(--ht-magenta) !important;
}

/* ========== CHAT MENSAJES ========== */
body.dark [class*="chat"] {
  background: var(--ht-bg-secondary) !important;
  border: 1px solid var(--ht-border-subtle) !important;
}

body.dark [class*="chat-message"] {
  background: var(--ht-bg-card) !important;
  border-left: 3px solid var(--ht-cyan) !important;
  padding: 12px !important;
  margin: 8px 0 !important;
  border-radius: 0 8px 8px 0 !important;
}

/* ========== STATUS ONLINE/OFFLINE ========== */
body.dark [class*="online"] {
  background: var(--ht-lime) !important;
  box-shadow: 0 0 8px var(--ht-lime) !important;
}

/* ========== LINKS ========== */
body.dark a {
  color: var(--ht-cyan) !important;
  text-decoration: none !important;
  transition: all 0.2s ease !important;
}

body.dark a:hover {
  color: var(--ht-magenta) !important;
  text-shadow: var(--ht-glow-magenta) !important;
}

/* ========== TOGGLE BUTTON ESPECIAL ========== */
body.dark .theme-toggle {
  background: linear-gradient(135deg, var(--ht-bg-hover), var(--ht-bg-card)) !important;
  border: 2px solid var(--ht-cyan) !important;
  color: var(--ht-cyan) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 1px !important;
  box-shadow: var(--ht-glow-cyan) !important;
}

body.dark .theme-toggle:hover {
  background: var(--ht-cyan) !important;
  color: #000 !important;
}
"""
    
    # Agregar al CSS
    with open("src/index.css", "a") as f:
        f.write(css_hitech)
    
    log_chat("✅", "Don", "✅ CSS Hi-Tech V2 agregado (paleta neón + alto contraste)", "work")
    
    # Mejorar componente toggle
    log_chat("🛠️", "Don", "🛠️  Mejorando componente toggle Hi-Tech...", "work")
    
    toggle_hitech = '''import { useState, useEffect } from 'react';

export function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      setIsDark(true);
      document.body.classList.add('dark');
    }
  }, []);

  const toggle = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    if (newMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button 
      onClick={toggle}
      className="theme-toggle"
      style={{
        padding: '8px 16px',
        borderRadius: '6px',
        border: isDark ? '2px solid #00f5ff' : '2px solid #666',
        background: isDark 
          ? 'linear-gradient(135deg, #1a1a25, #0a0a0f)' 
          : 'linear-gradient(135deg, #fff, #f0f0f0)',
        color: isDark ? '#00f5ff' : '#333',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '1px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: isDark ? '0 0 10px rgba(0, 245, 255, 0.5)' : 'none',
        transition: 'all 0.3s ease'
      }}
    >
      <span style={{ 
        fontSize: '14px',
        filter: isDark ? 'drop-shadow(0 0 4px #00f5ff)' : 'none'
      }}>
        {isDark ? '☀️' : '🌙'}
      </span>
      <span>
        {isDark ? 'CLARO' : 'OSCURO'}
      </span>
    </button>
  );
}
'''
    
    with open("src/components/DarkModeToggle.tsx", "w") as f:
        f.write(toggle_hitech)
    
    log_chat("✅", "Don", "✅ Componente toggle Hi-Tech creado", "work")
    
    # Test build
    log_chat("🧪", "Don", "🧪 Test de build...", "test")
    
    result = subprocess.run(
        ["npm", "run", "build"],
        capture_output=True,
        text=True,
        timeout=60
    )
    
    if result.returncode == 0:
        log_chat("✅", "Don", "✅ Build exitoso", "test")
    else:
        log_chat("⚠️", "Don", f"⚠️ Build con {result.stderr.count('error TS')} errores", "test")
        return False
    
    # Commit
    log_chat("💾", "Don", "💾 Commit de V2 Hi-Tech...", "commit")
    
    subprocess.run(["git", "add", "."], capture_output=True)
    result = subprocess.run(
        ["git", "commit", "-m", "[Don-UX-V2] Modo Oscuro HI-TECH: Neón + Alto Contraste + Glow Effects"],
        capture_output=True,
        text=True
    )
    
    if result.returncode == 0:
        log_chat("✅", "Don", "✅ Commit V2 realizado", "commit")
    
    log_chat("🎉", "Don", "🎉 TEMA HI-TECH V2 COMPLETADO", "complete")
    log_chat("✨", "Don", "Características:", "complete")
    log_chat("✨", "Don", "- Texto BLANCO puro (#ffffff)", "complete")
    log_chat("✨", "Don", "- Fondo NEGRO puro (#050505)", "complete")
    log_chat("✨", "Don", "- Colores NEON: Cyan, Magenta, Lime", "complete")
    log_chat("✨", "Don", "- Efectos GLOW en hover", "complete")
    log_chat("✨", "Don", "- Bordes brillantes", "complete")
    log_chat("✨", "Don", "- Estilo Cyberpunk/Futurista", "complete")
    
    return True

def main():
    print("=" * 80)
    print("🎨 UX V2 - Tema Hi-Tech Premium")
    print("=" * 80)
    
    with open(CHAT_LOG, "w") as f:
        pass
    
    success = ux_hitech_v2()
    
    if success:
        print("\n✅ Tema Hi-Tech V2 completado")
        print("   URL: http://178.156.239.108:5173")
    else:
        print("\n⚠️  Revisar errores")

if __name__ == "__main__":
    main()
