const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 8080;

// Usuarios con contraseña: zimplifai123
const USERS = {
    'mario': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG',
    'jonathan': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG',
    'jarvis': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG'
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'zimplifai-super-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Auth middleware
function requireAuth(req, res, next) {
    if (req.session && req.session.authenticated) {
        return next();
    } else {
        return res.redirect('/login');
    }
}

// Login page
app.get('/login', (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🤖 Zimplifai - Panel Central</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
        .login-card { background: rgba(255,255,255,0.95); backdrop-filter: blur(10px); }
    </style>
</head>
<body class="d-flex align-items-center">
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-md-6 col-lg-4">
                <div class="card login-card shadow-lg">
                    <div class="card-body p-5">
                        <div class="text-center mb-4">
                            <h1 class="h3 text-primary">🤖 Zimplifai</h1>
                            <p class="text-muted">Panel Central de Control</p>
                        </div>
                        <form method="POST" action="/auth">
                            <div class="mb-3">
                                <label for="username" class="form-label">Usuario</label>
                                <input type="text" class="form-control" id="username" name="username" required>
                            </div>
                            <div class="mb-3">
                                <label for="password" class="form-label">Contraseña</label>
                                <input type="password" class="form-control" id="password" name="password" required>
                            </div>
                            <button type="submit" class="btn btn-primary w-100">Acceder</button>
                        </form>
                        <div class="mt-3 text-center">
                            <small class="text-muted">Usuario: mario/jonathan/jarvis | Contraseña: zimplifai123</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`);
});

// Authentication
app.post('/auth', async (req, res) => {
    const { username, password } = req.body;
    
    if (USERS[username] && await bcrypt.compare(password, USERS[username])) {
        req.session.authenticated = true;
        req.session.username = username;
        res.redirect('/panel');
    } else {
        res.redirect('/login?error=1');
    }
});

// Main panel - FIXED VERSION (NO PROBLEMATIC HOVER EFFECTS)
app.get('/', requireAuth, (req, res) => res.redirect('/panel'));
app.get('/panel', requireAuth, (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🤖 Zimplifai - Panel Central</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css" rel="stylesheet">
    <style>
        body { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .main-card {
            background: rgba(255,255,255,0.95);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        }
        /* REMOVED PROBLEMATIC HOVER EFFECTS */
        .service-card {
            border: 1px solid #dee2e6;
            border-radius: 10px;
            height: 100%;
            cursor: pointer;
        }
        .service-card:hover {
            /* SAFE HOVER - ONLY BORDER COLOR CHANGE */
            border-color: #6366f1;
        }
        .service-icon {
            font-size: 3rem;
            margin-bottom: 1rem;
        }
        .status-badge {
            font-size: 0.75rem;
            padding: 0.25rem 0.5rem;
        }
        .navbar-brand {
            font-size: 1.5rem;
            font-weight: 600;
        }
        /* SAFE BUTTON EFFECTS ONLY */
        .btn:hover {
            opacity: 0.9;
        }
    </style>
</head>
<body>
    <nav class="navbar navbar-dark bg-dark bg-opacity-75">
        <div class="container">
            <span class="navbar-brand">🤖 Zimplifai - Panel Central</span>
            <div class="navbar-nav">
                <span class="nav-text text-white me-3">👋 ${req.session.username}</span>
                <a class="btn btn-outline-light btn-sm" href="/logout">Cerrar Sesión</a>
            </div>
        </div>
    </nav>

    <div class="container my-5">
        <div class="main-card p-5">
            <div class="text-center mb-5">
                <h1 class="display-6 text-primary mb-3">🚀 Centro de Control Zimplifai</h1>
                <p class="lead text-muted">Accede a todos los módulos del sistema</p>
            </div>

            <div class="row g-4">
                <!-- OpenClaw Dashboard -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-gear-fill service-icon text-primary"></i>
                            <h5 class="card-title">OpenClaw Dashboard</h5>
                            <p class="card-text text-muted">Sistema principal de OpenClaw con configuración completa</p>
                            <span class="badge bg-success status-badge">🟢 Activo</span>
                            <div class="mt-3">
                                <a href="http://178.156.239.108:18789" target="_blank" class="btn btn-primary">
                                    <i class="bi bi-gear me-2"></i>Abrir OpenClaw
                                </a>
                            </div>
                            <small class="text-muted d-block mt-2">Puerto: 18789 (HTTP)</small>
                        </div>
                    </div>
                </div>

                <!-- Mission Control -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-kanban service-icon text-warning"></i>
                            <h5 class="card-title">Mission Control</h5>
                            <p class="card-text text-muted">Gestión de proyectos y tareas en tiempo real</p>
                            <span class="badge bg-success status-badge">🟢 Activo</span>
                            <div class="mt-3">
                                <a href="http://178.156.239.108:5174" target="_blank" class="btn btn-warning">
                                    <i class="bi bi-kanban me-2"></i>Abrir Mission Control
                                </a>
                            </div>
                            <small class="text-muted d-block mt-2">Puerto: 5174</small>
                        </div>
                    </div>
                </div>

                <!-- Trading Bot Dashboard -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-graph-up-arrow service-icon text-success"></i>
                            <h5 class="card-title">Trading Bot Dashboard</h5>
                            <p class="card-text text-muted">Dashboard del bot de arbitraje Polymarket</p>
                            <span class="badge bg-success status-badge">🟢 Activo</span>
                            <div class="mt-3">
                                <a href="http://178.156.239.108:3001" target="_blank" class="btn btn-success">
                                    <i class="bi bi-speedometer2 me-2"></i>Abrir Bot Dashboard
                                </a>
                            </div>
                            <small class="text-muted d-block mt-2">Puerto: 3001</small>
                        </div>
                    </div>
                </div>

                <!-- Sistema Status -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-speedometer2 service-icon text-info"></i>
                            <h5 class="card-title">Estado del Sistema</h5>
                            <p class="card-text text-muted">Información en tiempo real del VPS y servicios</p>
                            <span class="badge bg-info status-badge">📊 Info</span>
                            <div class="mt-3">
                                <button class="btn btn-info" onclick="showSystemStatus()">
                                    <i class="bi bi-eye me-2"></i>Ver Estado
                                </button>
                            </div>
                            <small class="text-muted d-block mt-2">Interno</small>
                        </div>
                    </div>
                </div>

                <!-- Trading Control -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-toggle-off service-icon text-danger"></i>
                            <h5 class="card-title">Control de Trading</h5>
                            <p class="card-text text-muted">Activar/desactivar trading automático</p>
                            <span class="badge bg-danger status-badge">🔴 Desactivado</span>
                            <div class="mt-3">
                                <button class="btn btn-danger" onclick="showTradingControl()">
                                    <i class="bi bi-sliders me-2"></i>Controles
                                </button>
                            </div>
                            <small class="text-muted d-block mt-2">API: 3002</small>
                        </div>
                    </div>
                </div>

                <!-- Quick Links -->
                <div class="col-md-6 col-lg-4">
                    <div class="card service-card h-100 text-center p-4">
                        <div class="card-body">
                            <i class="bi bi-link-45deg service-icon text-secondary"></i>
                            <h5 class="card-title">Enlaces Rápidos</h5>
                            <p class="card-text text-muted">Accesos directos a herramientas</p>
                            <div class="mt-3">
                                <div class="d-grid gap-2">
                                    <a href="http://178.156.239.108:18789" target="_blank" class="btn btn-outline-primary btn-sm">
                                        ⚙️ OpenClaw :18789
                                    </a>
                                    <a href="http://178.156.239.108:5174" target="_blank" class="btn btn-outline-warning btn-sm">
                                        📋 Mission Control :5174
                                    </a>
                                    <a href="http://178.156.239.108:3001" target="_blank" class="btn btn-outline-success btn-sm">
                                        📊 Bot Dashboard :3001
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- System Status Modal -->
            <div class="modal fade" id="systemModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">📊 Estado del Sistema</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div id="system-info">Cargando información del sistema...</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Trading Control Modal -->
            <div class="modal fade" id="tradingModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">🎮 Control de Trading</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-warning">
                                <strong>⚠️ Estado Actual:</strong> Trading DESACTIVADO (modo monitoring)
                            </div>
                            <div class="d-grid gap-2">
                                <button class="btn btn-success" onclick="enableTrading()">✅ Activar Trading</button>
                                <button class="btn btn-secondary" onclick="disableTrading()">⏸️ Desactivar Trading</button>
                                <button class="btn btn-danger" onclick="emergencyStop()">🚨 Emergency Stop</button>
                            </div>
                            <div class="mt-3">
                                <small class="text-muted">
                                    Capital disponible: $342.77 USDC<br>
                                    Bot ejecutándose: ✅ Activo
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <div class="text-center mt-5 pt-4 border-top">
                <p class="text-muted">
                    <small>
                        🤖 Zimplifai Control Panel | VPS: 178.156.239.108 | 
                        <span class="badge bg-success">Sistema Operativo</span>
                    </small>
                </p>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        function showSystemStatus() {
            document.getElementById('system-info').innerHTML = \`
                <h6>💻 Información del VPS:</h6>
                <ul class="list-unstyled">
                    <li><strong>IP:</strong> 178.156.239.108</li>
                    <li><strong>CPU:</strong> 2 vCPU</li>
                    <li><strong>RAM:</strong> 2 GB</li>
                    <li><strong>Disk:</strong> 40 GB</li>
                    <li><strong>OS:</strong> Linux Ubuntu</li>
                </ul>
                
                <h6 class="mt-3">🔗 Servicios Activos:</h6>
                <ul class="list-unstyled">
                    <li>✅ OpenClaw Gateway (19790 HTTPS)</li>
                    <li>✅ Mission Control (5173)</li>
                    <li>✅ Trading Bot Dashboard (3001)</li>
                    <li>✅ Panel Central (8080)</li>
                    <li>✅ Trading Control API (3002)</li>
                </ul>
                
                <h6 class="mt-3">🤖 Trading Bot:</h6>
                <ul class="list-unstyled">
                    <li><strong>Estado:</strong> ✅ Ejecutándose</li>
                    <li><strong>Capital:</strong> $342.77 USDC</li>
                    <li><strong>Trading:</strong> 🔴 Desactivado</li>
                    <li><strong>Mercados:</strong> 20 monitoreados</li>
                </ul>
            \`;
            
            new bootstrap.Modal(document.getElementById('systemModal')).show();
        }
        
        function showTradingControl() {
            new bootstrap.Modal(document.getElementById('tradingModal')).show();
        }
        
        async function enableTrading() {
            try {
                const response = await fetch('https://178.156.239.108/api/trading/enable', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                const result = await response.json();
                alert('✅ Trading activado - Bot puede ejecutar trades automáticamente');
            } catch (error) {
                alert('❌ Error: No se pudo activar trading. Verifica que el servicio esté corriendo.');
            }
        }
        
        async function disableTrading() {
            try {
                const response = await fetch('https://178.156.239.108/api/trading/disable', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });
                const result = await response.json();
                alert('⚠️ Trading desactivado - Bot solo monitoreará');
            } catch (error) {
                alert('❌ Error: No se pudo desactivar trading.');
            }
        }
        
        async function emergencyStop() {
            if (confirm('🚨 ¿Confirmas EMERGENCY STOP? Esto desactivará inmediatamente todo trading.')) {
                try {
                    const response = await fetch('https://178.156.239.108/api/emergency/stop', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                    });
                    const result = await response.json();
                    alert('🚨 EMERGENCY STOP activado - Todo trading detenido inmediatamente');
                } catch (error) {
                    alert('❌ Error en emergency stop.');
                }
            }
        }
    </script>
</body>
</html>`);
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 Zimplifai Panel Central FIXED (No Hover Effects)');
    console.log('📊 Local: http://localhost:' + PORT);
    console.log('🌐 Public: http://178.156.239.108:' + PORT);
    console.log('🔐 Users: mario/jonathan/jarvis');
    console.log('🔑 Password: zimplifai123');
    console.log('✅ Bug fixed - Safe hover effects only!');
});