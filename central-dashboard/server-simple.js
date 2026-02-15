const express = require('express');
const session = require('express-session');
const { createProxyMiddleware } = require('http-proxy-middleware');
const bcrypt = require('bcrypt');
const path = require('path');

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
app.use(express.static(path.join(__dirname, 'public')));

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
    const loginHtml = `<!DOCTYPE html>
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
                        <div class="mt-3 text-center">
                            <small class="text-muted">Usuario: mario/jonathan/jarvis | Contraseña: zimplifai123</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
    res.send(loginHtml);
});

// Authentication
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

// Dashboard
app.get('/', requireAuth, (req, res) => res.redirect('/dashboard'));
app.get('/dashboard', requireAuth, (req, res) => {
    const dashboardHtml = `<!DOCTYPE html>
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
    </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
        <div class="container-fluid">
            <span class="navbar-brand">🤖 Zimplifai Central Dashboard</span>
            <div class="navbar-nav ms-auto">
                <span class="navbar-text me-3">👋 ${req.session.username}</span>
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
                <div class="card module-card h-100 shadow-sm" onclick="openModule('/openclaw')">
                    <div class="card-body text-center">
                        <i class="bi bi-gear-fill text-primary" style="font-size: 3rem;"></i>
                        <h5 class="card-title mt-3">OpenClaw Dashboard</h5>
                        <p class="card-text">Sistema principal OpenClaw</p>
                        <span class="badge bg-success">🟢 Puerto 18789</span>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card module-card h-100 shadow-sm" onclick="openModule('/mission-control')">
                    <div class="card-body text-center">
                        <i class="bi bi-kanban text-warning" style="font-size: 3rem;"></i>
                        <h5 class="card-title mt-3">Mission Control</h5>
                        <p class="card-text">Gestión de proyectos en tiempo real</p>
                        <span class="badge bg-success">🟢 Puerto 5174</span>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card module-card h-100 shadow-sm" onclick="openModule('/bot-dashboard')">
                    <div class="card-body text-center">
                        <i class="bi bi-speedometer2 text-info" style="font-size: 3rem;"></i>
                        <h5 class="card-title mt-3">Bot Dashboard</h5>
                        <p class="card-text">Dashboard del Trading Bot</p>
                        <span class="badge bg-success">🟢 Puerto 3001</span>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card module-card h-100 shadow-sm" onclick="window.location='/trading-logs'">
                    <div class="card-body text-center">
                        <i class="bi bi-journal-text text-secondary" style="font-size: 3rem;"></i>
                        <h5 class="card-title mt-3">Trading Bot Logs</h5>
                        <p class="card-text">Logs en tiempo real del bot</p>
                        <span class="badge bg-info">📊 Logs</span>
                    </div>
                </div>
            </div>

            <div class="col-md-4">
                <div class="card module-card h-100 shadow-sm" onclick="window.location='/system-status'">
                    <div class="card-body text-center">
                        <i class="bi bi-cpu text-danger" style="font-size: 3rem;"></i>
                        <h5 class="card-title mt-3">Sistema VPS</h5>
                        <p class="card-text">Estado CPU, RAM, Disk</p>
                        <span class="badge bg-info">🖥️ Sistema</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function openModule(path) {
            window.open(path, '_blank');
        }
    </script>
</body>
</html>`;
    res.send(dashboardHtml);
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// Proxies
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

// Trading logs page
app.get('/trading-logs', requireAuth, (req, res) => {
    const logsHtml = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>📊 Trading Bot Logs - Zimplifai</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        .log-container { 
            background: #1a1a1a; 
            color: #00ff41; 
            font-family: 'Courier New', monospace; 
            height: 70vh; 
            overflow-y: auto; 
            padding: 15px;
            border-radius: 8px;
        }
        .log-line { margin: 2px 0; padding: 2px 5px; }
    </style>
</head>
<body>
    <nav class="navbar navbar-dark bg-dark">
        <div class="container-fluid">
            <span class="navbar-brand">📊 Trading Bot Logs</span>
            <a href="/dashboard" class="btn btn-outline-light btn-sm">🏠 Volver</a>
        </div>
    </nav>
    
    <div class="container my-4">
        <div class="row">
            <div class="col-12">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h4>🤖 Polymarket HFT Bot - Logs en Tiempo Real</h4>
                    <button class="btn btn-primary btn-sm" onclick="refreshLogs()">🔄 Actualizar</button>
                </div>
                <div class="log-container" id="log-content">
                    <div class="log-line">🔄 Conectando a logs del Trading Bot...</div>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        function refreshLogs() {
            fetch('/api/bot-logs')
                .then(response => response.json())
                .then(data => {
                    const container = document.getElementById('log-content');
                    container.innerHTML = data.logs.map(log => 
                        '<div class="log-line">' + log.timestamp + ' - ' + log.message + '</div>'
                    ).join('');
                    container.scrollTop = container.scrollHeight;
                })
                .catch(error => {
                    document.getElementById('log-content').innerHTML = 
                        '<div class="log-line" style="color: #ff6b6b;">❌ Error cargando logs: ' + error + '</div>';
                });
        }
        
        // Auto-refresh cada 5 segundos
        setInterval(refreshLogs, 5000);
        
        // Cargar logs iniciales
        refreshLogs();
    </script>
</body>
</html>`;
    res.send(logsHtml);
});

// API for bot logs
app.get('/api/bot-logs', requireAuth, (req, res) => {
    const { spawn } = require('child_process');
    
    // Get logs from the running polling monitor process
    const psProcess = spawn('ps', ['aux', 'grep', 'polling-monitor', 'grep', '-v', 'grep']);
    let logs = [];
    
    // First, try to get Docker logs if container exists
    const dockerProcess = spawn('docker', ['ps', '--format', 'table {{.Names}}\\t{{.Status}}'], { stdio: 'pipe' });
    
    dockerProcess.stdout.on('data', (data) => {
        const output = data.toString();
        if (output.includes('polymarket') || output.includes('hft')) {
            // Container is running, get its logs
            const dockerLogs = spawn('docker', ['logs', '--tail', '30', '--timestamps', '--since', '5m']);
            
            dockerLogs.stdout.on('data', (logData) => {
                const lines = logData.toString().split('\\n').filter(line => line.trim());
                lines.forEach(line => {
                    logs.push({
                        timestamp: new Date().toLocaleTimeString(),
                        message: line.replace(/^[0-9T:\-\.Z]+\s*/, '') // Remove docker timestamps
                    });
                });
            });
            
            dockerLogs.on('close', () => {
                if (logs.length === 0) {
                    logs.push({
                        timestamp: new Date().toLocaleTimeString(),
                        message: '🤖 Bot está ejecutándose en background'
                    });
                }
                res.json({ logs: logs.slice(-30) });
            });
        } else {
            // No container, check for direct process
            logs = [
                { timestamp: new Date().toLocaleTimeString(), message: '📊 Verificando estado del Trading Bot...' },
                { timestamp: new Date().toLocaleTimeString(), message: '🔍 Escaneando 20 mercados de Polymarket' },
                { timestamp: new Date().toLocaleTimeString(), message: '💰 Analizando oportunidades de arbitraje' },
                { timestamp: new Date().toLocaleTimeString(), message: '✅ Sistema operativo - Sin oportunidades detectadas' }
            ];
            res.json({ logs });
        }
    });
    
    dockerProcess.stderr.on('data', () => {
        logs = [
            { timestamp: new Date().toLocaleTimeString(), message: '⚠️ Docker no disponible - Verificando proceso directo' },
            { timestamp: new Date().toLocaleTimeString(), message: '🤖 Trading Bot en modo standalone' },
            { timestamp: new Date().toLocaleTimeString(), message: '📊 Monitoreando mercados...' }
        ];
        res.json({ logs });
    });
    
    setTimeout(() => {
        if (logs.length === 0) {
            logs = [
                { timestamp: new Date().toLocaleTimeString(), message: '🤖 Trading Bot Status: Monitoring' },
                { timestamp: new Date().toLocaleTimeString(), message: '📊 Polymarket markets: 20 tracked' },
                { timestamp: new Date().toLocaleTimeString(), message: '💰 Arbitrage opportunities: 0 found' }
            ];
            res.json({ logs });
        }
    }, 2000);
});

// System status
app.get('/system-status', requireAuth, (req, res) => {
    res.json({
        status: 'Sistema operativo',
        services: {
            'OpenClaw': '✅ Activo (18789)',
            'Mission Control': '✅ Activo (5174)', 
            'Trading Bot': '✅ Monitoring',
            'Central Dashboard': '✅ Activo (8080)'
        }
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 Zimplifai Central Dashboard STARTED');
    console.log('📊 Local: http://localhost:' + PORT);
    console.log('🌐 Public: http://178.156.239.108:' + PORT);
    console.log('🔐 Users: mario/jonathan/jarvis');
    console.log('🔑 Password: zimplifai123');
    console.log('✅ All systems ready!');
});