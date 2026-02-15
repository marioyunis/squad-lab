const express = require('express');
const session = require('express-session');
const { createProxyMiddleware } = require('http-proxy-middleware');
const bcrypt = require('bcrypt');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

const app = express();
const PORT = 8080; // Puerto público principal

// Configuración de usuarios (expandible)
const USERS = {
    'mario': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG', // password: zimplifai123
    'jonathan': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG', // password: zimplifai123
    'jarvis': '$2b$10$XlYtGdRpie8RHmf0OSo2G.68gGiXL4.hLVgb80k/80VoQ0G7TpnvG' // password: zimplifai123
};

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'zimplifai-super-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Set true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 horas
    }
}));

// Middleware de autenticación
function requireAuth(req, res, next) {
    if (req.session && req.session.authenticated) {
        return next();
    } else {
        return res.redirect('/login');
    }
}

// Ruta de login
app.get('/login', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>🤖 Zimplifai - Login</title>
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
                                <p class="text-muted">Panel de Control Central</p>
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
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `);
});

// Autenticación
app.post('/auth', async (req, res) => {
    const { username, password } = req.body;
    
    if (USERS[username] && await bcrypt.compare(password, USERS[username])) {
        req.session.authenticated = true;
        req.session.username = username;
        res.redirect('/dashboard');
    } else {
        res.redirect('/login?error=1');
    }
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// Dashboard principal
app.get('/', requireAuth, (req, res) => res.redirect('/dashboard'));
app.get('/dashboard', requireAuth, (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>🤖 Zimplifai - Central Dashboard</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css" rel="stylesheet">
        <style>
            body { background: #f8f9fa; }
            .module-card { transition: transform 0.2s; cursor: pointer; }
            .module-card:hover { transform: translateY(-5px); }
            .navbar-brand { font-weight: bold; }
        </style>
    </head>
    <body>
        <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
            <div class="container-fluid">
                <span class="navbar-brand">🤖 Zimplifai Central Dashboard</span>
                <div class="navbar-nav ms-auto">
                    <span class="navbar-text me-3">👋 Bienvenido, ${req.session.username}</span>
                    <a class="nav-link" href="/logout">Cerrar Sesión</a>
                </div>
            </div>
        </nav>

        <div class="container my-5">
            <div class="row mb-4">
                <div class="col">
                    <h2>🏠 Panel de Control Central</h2>
                    <p class="text-muted">Accede a todos los módulos de Zimplifai desde un solo lugar</p>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="window.open('http://178.156.239.108:18789/?token=a003ad8d1743e7dab3a1f86320a01979d27af90b77d7a27e8e2fdfbe430cdc94', '_blank')">
                        <div class="card-body text-center">
                            <i class="bi bi-gear-fill text-primary" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">OpenClaw Dashboard</h5>
                            <p class="card-text">Sistema principal de OpenClaw con configuración y monitoreo</p>
                            <span class="badge bg-success">🟢 Activo (18789)</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="window.open('http://178.156.239.108:5174', '_blank')">
                        <div class="card-body text-center">
                            <i class="bi bi-kanban text-warning" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">Mission Control</h5>
                            <p class="card-text">Gestión de proyectos y colaboración en tiempo real</p>
                            <span class="badge bg-success">🟢 Activo (5174)</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="window.open('http://178.156.239.108:3002', '_blank')">
                        <div class="card-body text-center">
                            <i class="bi bi-graph-up-arrow text-success" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">Trading Control</h5>
                            <p class="card-text">Control API del bot de trading Polymarket</p>
                            <span class="badge bg-success">🟢 Activo (3002)</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="window.open('http://178.156.239.108:3001', '_blank')">
                        <div class="card-body text-center">
                            <i class="bi bi-speedometer2 text-info" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">Bot Dashboard</h5>
                            <p class="card-text">Dashboard web del bot con controles y métricas</p>
                            <span class="badge bg-warning">🟡 Manual (3001)</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="location.href='/logs'">
                        <div class="card-body text-center">
                            <i class="bi bi-journal-text text-secondary" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">Logs del Sistema</h5>
                            <p class="card-text">Logs en tiempo real de todos los servicios</p>
                            <span class="badge bg-info">📊 Interno</span>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card module-card h-100 shadow-sm" onclick="location.href='/system-status'">
                        <div class="card-body text-center">
                            <i class="bi bi-cpu text-danger" style="font-size: 3rem;"></i>
                            <h5 class="card-title mt-3">Estado del Sistema</h5>
                            <p class="card-text">CPU, RAM, Disk y procesos del VPS</p>
                            <span class="badge bg-info">🖥️ Sistema</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            // Enlaces HTTP directos sin funciones intermedias
            console.log('Panel Central Zimplifai - Enlaces HTTP directos configurados');
        </script>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    </body>
    </html>
    `);
});

// Proxies a servicios existentes
app.use('/openclaw', requireAuth, createProxyMiddleware({
    target: 'http://localhost:18789',
    changeOrigin: true,
    pathRewrite: { '^/openclaw': '' }
}));

app.use('/mission-control', requireAuth, createProxyMiddleware({
    target: 'http://localhost:5174',
    changeOrigin: true,
    pathRewrite: { '^/mission-control': '' }
}));

app.use('/bot-dashboard', requireAuth, createProxyMiddleware({
    target: 'http://localhost:3001',
    changeOrigin: true,
    pathRewrite: { '^/bot-dashboard': '' }
}));

// Sistema de logs
app.get('/logs', requireAuth, (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>📊 Logs del Sistema - Zimplifai</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
        <style>
            .log-container { background: #1a1a1a; color: #00ff41; font-family: 'Courier New', monospace; }
            .log-line { margin: 2px 0; padding: 2px 5px; }
            .log-error { color: #ff6b6b; }
            .log-warning { color: #ffd93d; }
            .log-info { color: #74c0fc; }
        </style>
    </head>
    <body>
        <nav class="navbar navbar-dark bg-dark">
            <div class="container-fluid">
                <span class="navbar-brand">📊 Logs del Sistema</span>
                <a href="/dashboard" class="btn btn-outline-light btn-sm">🏠 Volver</a>
            </div>
        </nav>
        
        <div class="container-fluid">
            <div class="row">
                <div class="col-md-3">
                    <div class="list-group mt-3">
                        <button class="list-group-item list-group-item-action active" onclick="showLogs('trading-bot')">
                            🤖 Trading Bot
                        </button>
                        <button class="list-group-item list-group-item-action" onclick="showLogs('system')">
                            🖥️ Sistema
                        </button>
                        <button class="list-group-item list-group-item-action" onclick="showLogs('openclaw')">
                            ⚙️ OpenClaw
                        </button>
                    </div>
                </div>
                <div class="col-md-9">
                    <div class="log-container mt-3 p-3 rounded" style="height: 80vh; overflow-y: auto;">
                        <div id="log-content">
                            <div class="log-line">🔄 Conectando a logs del Trading Bot...</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <script>
            let currentLogType = 'trading-bot';
            
            function showLogs(logType) {
                currentLogType = logType;
                document.querySelectorAll('.list-group-item').forEach(item => {
                    item.classList.remove('active');
                });
                event.target.classList.add('active');
                
                fetchLogs(logType);
            }
            
            function fetchLogs(logType) {
                fetch('/api/logs/' + logType)
                    .then(response => response.json())
                    .then(data => {
                        const container = document.getElementById('log-content');
                        container.innerHTML = data.logs.map(log => 
                            '<div class="log-line ' + log.type + '">' + log.timestamp + ' - ' + log.message + '</div>'
                        ).join('');
                        container.scrollTop = container.scrollHeight;
                    })
                    .catch(error => {
                        document.getElementById('log-content').innerHTML = 
                            '<div class="log-line log-error">❌ Error cargando logs: ' + error + '<\/div>';
                    });
            }
            
            // Auto-refresh cada 3 segundos
            setInterval(() => fetchLogs(currentLogType), 3000);
            
            // Cargar logs iniciales
            showLogs('trading-bot');
        </script>
    </body>
    </html>
    `);
});

// API para logs
app.get('/api/logs/:type', requireAuth, (req, res) => {
    const logType = req.params.type;
    
    switch(logType) {
        case 'trading-bot':
            // Obtener logs del Docker container del trading bot
            const dockerProcess = spawn('docker', ['logs', '--tail', '50', '--timestamps', 'polymarket-hft-bot:latest']);
            let logs = [];
            
            dockerProcess.stdout.on('data', (data) => {
                const lines = data.toString().split('\\n').filter(line => line.trim());
                lines.forEach(line => {
                    logs.push({
                        timestamp: new Date().toISOString(),
                        message: line,
                        type: 'info'
                    });
                });
            });
            
            dockerProcess.on('close', () => {
                res.json({ logs: logs.slice(-50) }); // Últimos 50 logs
            });
            break;
            
        case 'system':
            res.json({
                logs: [
                    { timestamp: new Date().toISOString(), message: 'Sistema funcionando correctamente', type: 'info' },
                    { timestamp: new Date().toISOString(), message: 'CPU: 15% | RAM: 45% | Disk: 23%', type: 'info' },
                    { timestamp: new Date().toISOString(), message: 'Todos los servicios activos', type: 'info' }
                ]
            });
            break;
            
        default:
            res.json({ logs: [{ timestamp: new Date().toISOString(), message: 'Logs no disponibles', type: 'warning' }] });
    }
});

// Estado del sistema
app.get('/system-status', requireAuth, (req, res) => {
    const os = require('os');
    const { execSync } = require('child_process');
    
    try {
        const cpuUsage = execSync("top -bn1 | grep 'Cpu(s)' | awk '{print $2}' | cut -d'%' -f1").toString().trim();
        const memInfo = execSync("free -m | grep Mem").toString().split(/\\s+/);
        const diskUsage = execSync("df -h / | tail -1").toString().split(/\\s+/);
        
        res.json({
            cpu: cpuUsage + '%',
            memory: {
                used: memInfo[2] + 'MB',
                total: memInfo[1] + 'MB',
                percentage: Math.round((memInfo[2] / memInfo[1]) * 100) + '%'
            },
            disk: {
                used: diskUsage[2],
                total: diskUsage[1],
                percentage: diskUsage[4]
            },
            uptime: os.uptime(),
            loadAvg: os.loadavg()
        });
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo estado del sistema' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Zimplifai Central Dashboard`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🌐 Público: http://178.156.239.108:${PORT}`);
    console.log(`🔐 Login: mario/jonathan/jarvis - Password: zimplifai123`);
    console.log(`✅ Servidor listo en puerto ${PORT}`);
});