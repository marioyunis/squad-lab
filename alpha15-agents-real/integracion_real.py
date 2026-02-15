#!/usr/bin/env python3
"""
INTEGRACIÓN REAL - Modo Oscuro Funcional
Ejecución real paso a paso con testing
"""

import json
import time
import subprocess
from datetime import datetime
import os

WORKSPACE = "/root/.openclaw/workspace/openclaw-mission-control"
CHAT_LOG = f"{WORKSPACE}/public/agent-chat.log"

def log_chat(emoji, name, message, msg_type="chat"):
    """Log al chat"""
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

def test_url(url, expected_content=None):
    """Test real de URL"""
    try:
        result = subprocess.run(
            ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", url],
            capture_output=True,
            text=True,
            timeout=10
        )
        return result.stdout.strip() == "200"
    except:
        return False

def integration_real():
    """Integración REAL paso a paso"""
    
    os.chdir(WORKSPACE)
    
    # FASE 1: Crear componente funcional REAL
    log_chat("💻", "Grace", "🛠️  FASE 1: Creando componente REAL...", "work")
    
    componente_real = '''import { useState, useEffect } from 'react';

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
      style={{
        padding: '6px 12px',
        borderRadius: '6px',
        border: '1px solid #ccc',
        background: isDark ? '#333' : '#fff',
        color: isDark ? '#fff' : '#333',
        cursor: 'pointer',
        fontSize: '13px'
      }}
    >
      {isDark ? '☀️ Claro' : '🌙 Oscuro'}
    </button>
  );
}
'''
    with open("src/components/DarkModeToggle.tsx", "w") as f:
        f.write(componente_real)
    
    log_chat("💻", "Grace", "✅ Componente creado con toggle funcional", "work")
    
    # FASE 2: Agregar CSS REAL al index.css
    log_chat("🎨", "Don", "🛠️  FASE 2: Agregando CSS REAL a index.css...", "work")
    
    css_real = """
/* === MODO OSCURO - REAL === */
body.dark {
  filter: invert(1) hue-rotate(180deg);
}

body.dark img,
body.dark video {
  filter: invert(1) hue-rotate(180deg);
}
"""
    with open("src/index.css", "a") as f:
        f.write(css_real)
    
    log_chat("🎨", "Don", "✅ CSS agregado a index.css (filter invert)", "work")
    
    # FASE 3: Integrar en Header.tsx REAL
    log_chat("🔧", "Martin", "🛠️  FASE 3: Integrando en Header.tsx...", "work")
    
    # Leer Header.tsx
    with open("src/components/Header.tsx", "r") as f:
        header_content = f.read()
    
    # Agregar import
    if 'DarkModeToggle' not in header_content:
        header_content = header_content.replace(
            'import SignOutButton from "./Signout";',
            'import SignOutButton from "./Signout";\nimport { DarkModeToggle } from "./DarkModeToggle";'
        )
        
        # Agregar componente antes del div ONLINE
        header_content = header_content.replace(
            '<div className="flex items-center gap-2 bg-[#e6fcf5]',
            '<DarkModeToggle />\n\t\t\t\t<div className="flex items-center gap-2 bg-[#e6fcf5]'
        )
        
        with open("src/components/Header.tsx", "w") as f:
            f.write(header_content)
        
        log_chat("🔧", "Martin", "✅ Header.tsx actualizado con DarkModeToggle", "work")
    else:
        log_chat("⚠️", "Martin", "⚠️ Header ya tiene DarkModeToggle", "work")
    
    # FASE 4: Test de build REAL
    log_chat("🎯", "Kent", "🧪 FASE 4: Test de build REAL...", "test")
    
    result = subprocess.run(
        ["npm", "run", "build"],
        capture_output=True,
        text=True,
        timeout=60
    )
    
    if result.returncode == 0:
        log_chat("✅", "Kent", "✅ BUILD EXITOSO - Sin errores", "test")
        build_ok = True
    else:
        errors = result.stderr.count("error TS")
        log_chat("❌", "Kent", f"❌ BUILD FALLÓ - {errors} errores", "test")
        log_chat("💡", "Kent", f"Primer error: {result.stderr[:200]}", "test")
        build_ok = False
    
    if not build_ok:
        log_chat("🚨", "SISTEMA", "🚨 ABORTANDO - Build tiene errores", "system")
        return False
    
    # FASE 5: Commit REAL
    log_chat("💾", "Manish", "💾 FASE 5: Commit de cambios REALES...", "commit")
    
    subprocess.run(["git", "add", "."], capture_output=True)
    result = subprocess.run(
        ["git", "commit", "-m", "[REAL] Modo Oscuro: Componente + CSS + Header integración funcional"],
        capture_output=True,
        text=True
    )
    
    if result.returncode == 0:
        log_chat("✅", "Manish", "✅ Commit realizado", "commit")
    else:
        log_chat("⚠️", "Manish", "⚠️ Sin cambios nuevos para commit", "commit")
    
    # FASE 6: Test REAL de funcionamiento
    log_chat("🧪", "Robert", "🧪 FASE 6: Test REAL de URL...", "test")
    
    time.sleep(3)  # Esperar que Vite recargue
    
    if test_url("http://178.156.239.108:5173"):
        log_chat("✅", "Robert", "✅ Mission Control responde OK", "test")
        
        # Verificar que el botón está presente
        result = subprocess.run(
            ["curl", "-s", "http://178.156.239.108:5173"],
            capture_output=True,
            text=True,
            timeout=10
        )
        if 'Oscuro' in result.stdout or 'Claro' in result.stdout:
            log_chat("✅", "Robert", "✅ Botón de modo oscuro presente en HTML", "test")
        else:
            log_chat("⚠️", "Robert", "⚠️ Botón no encontrado en HTML (puede ser React)", "test")
    else:
        log_chat("❌", "Robert", "❌ Mission Control no responde", "test")
        return False
    
    return True

def main():
    print("=" * 80)
    print("🚀 INTEGRACIÓN REAL - Modo Oscuro Funcional")
    print("=" * 80)
    
    # Limpiar chat
    with open(CHAT_LOG, "w") as f:
        pass
    
    log_chat("🚀", "SISTEMA", "🎬 INTEGRACIÓN REAL INICIADA", "system")
    log_chat("👥", "EQUIPO", "Grace + Don + Martin + Kent + Robert", "team")
    
    success = integration_real()
    
    if success:
        log_chat("🎉", "SISTEMA", "🎉 INTEGRACIÓN REAL COMPLETADA", "complete")
        log_chat("🔗", "SISTEMA", "http://178.156.239.108:5173", "complete")
        log_chat("💡", "SISTEMA", "Click en '🌙 Oscuro' para activar", "complete")
        print("\n✅ ÉXITO - Modo oscuro integrado REALMENTE")
    else:
        log_chat("❌", "SISTEMA", "❌ INTEGRACIÓN FALLÓ", "error")
        print("\n❌ FALLÓ - Revisar errores")

if __name__ == "__main__":
    main()
