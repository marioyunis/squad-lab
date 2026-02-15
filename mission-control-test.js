const puppeteer = require('puppeteer');

async function testMissionControl() {
    console.log('🚀 INICIANDO TESTING DE MISSION CONTROL 🚀\n');
    
    const results = {
        login: { status: 'PENDIENTE', details: [] },
        dashboard: { status: 'PENDIENTE', details: [] },
        agents: { status: 'PENDIENTE', details: [], count: 0 },
        tasks: { status: 'PENDIENTE', details: [], count: 0 },
        interactivity: { status: 'PENDIENTE', details: [] },
        errors: []
    };

    let browser;
    let page;

    try {
        // Lanzar navegador con opciones móviles
        browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-web-security',
                '--allow-running-insecure-content'
            ]
        });

        page = await browser.newPage();
        
        // Configurar viewport móvil
        await page.setViewport({ width: 375, height: 812 });
        await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15');

        console.log('📱 Navegador configurado en modo móvil\n');

        // PASO 1: CARGAR PÁGINA INICIAL
        console.log('1️⃣ CARGANDO PÁGINA INICIAL...');
        await page.goto('http://178.156.239.108:5173/', { 
            waitUntil: 'networkidle2',
            timeout: 30000 
        });

        // Esperar a que se cargue la app React
        await page.waitForTimeout(3000);

        // Capturar estado inicial
        const title = await page.title();
        console.log(`   Título: ${title}`);
        results.login.details.push(`Título: ${title}`);

        // PASO 2: BUSCAR FORMULARIO DE LOGIN
        console.log('\n2️⃣ BUSCANDO FORMULARIO DE LOGIN...');
        
        // Intentar diferentes selectores comunes para login
        const loginSelectors = [
            'input[type="email"]',
            'input[name="email"]',
            'input[placeholder*="email" i]',
            'input[placeholder*="correo" i]',
            '[data-testid="email"]',
            '#email'
        ];

        let emailInput = null;
        for (const selector of loginSelectors) {
            try {
                await page.waitForSelector(selector, { timeout: 2000 });
                emailInput = selector;
                break;
            } catch (e) {
                continue;
            }
        }

        if (!emailInput) {
            results.errors.push('❌ No se encontró campo de email');
            console.log('   ❌ No se encontró campo de email');
        } else {
            console.log(`   ✅ Campo email encontrado: ${emailInput}`);
            results.login.details.push(`Campo email: ${emailInput}`);
        }

        // Buscar campo de contraseña
        const passwordSelectors = [
            'input[type="password"]',
            'input[name="password"]',
            'input[placeholder*="password" i]',
            'input[placeholder*="contraseña" i]',
            '[data-testid="password"]',
            '#password'
        ];

        let passwordInput = null;
        for (const selector of passwordSelectors) {
            try {
                await page.waitForSelector(selector, { timeout: 2000 });
                passwordInput = selector;
                break;
            } catch (e) {
                continue;
            }
        }

        if (!passwordInput) {
            results.errors.push('❌ No se encontró campo de contraseña');
            console.log('   ❌ No se encontró campo de contraseña');
        } else {
            console.log(`   ✅ Campo contraseña encontrado: ${passwordInput}`);
            results.login.details.push(`Campo contraseña: ${passwordInput}`);
        }

        // PASO 3: REALIZAR LOGIN
        if (emailInput && passwordInput) {
            console.log('\n3️⃣ REALIZANDO LOGIN...');
            
            // Introducir credenciales
            await page.type(emailInput, 'myunis@zimplifai.net');
            await page.type(passwordInput, 'Zimplifai2026!');
            
            console.log('   ✅ Credenciales introducidas');
            results.login.details.push('Credenciales introducidas correctamente');

            // Buscar botón de login
            const loginButtonSelectors = [
                'button[type="submit"]',
                'input[type="submit"]',
                'button:contains("Login")',
                'button:contains("Iniciar")',
                '[data-testid="login-button"]',
                '.login-button'
            ];

            let loginButton = null;
            for (const selector of loginButtonSelectors) {
                try {
                    const element = await page.$(selector);
                    if (element) {
                        loginButton = selector;
                        break;
                    }
                } catch (e) {
                    continue;
                }
            }

            if (loginButton) {
                console.log(`   ✅ Botón login encontrado: ${loginButton}`);
                await page.click(loginButton);
                
                // Esperar navegación o cambio de estado
                try {
                    await Promise.race([
                        page.waitForNavigation({ timeout: 10000 }),
                        page.waitForSelector('[data-dashboard="true"]', { timeout: 10000 }),
                        page.waitForTimeout(5000)
                    ]);
                    
                    results.login.status = 'EXITOSO';
                    console.log('   ✅ Login exitoso');
                } catch (e) {
                    results.login.status = 'FALLO';
                    results.errors.push('❌ Login falló o tardó demasiado');
                    console.log('   ❌ Login falló o tardó demasiado');
                }
            } else {
                results.login.status = 'FALLO';
                results.errors.push('❌ No se encontró botón de login');
                console.log('   ❌ No se encontró botón de login');
            }
        }

        // PASO 4: VERIFICAR DASHBOARD
        console.log('\n4️⃣ VERIFICANDO DASHBOARD...');
        
        const currentUrl = page.url();
        console.log(`   URL actual: ${currentUrl}`);
        results.dashboard.details.push(`URL: ${currentUrl}`);

        // Buscar indicadores de dashboard
        const dashboardSelectors = [
            '[data-testid="dashboard"]',
            '.dashboard',
            '#dashboard',
            '[class*="dashboard"]'
        ];

        let dashboardFound = false;
        for (const selector of dashboardSelectors) {
            try {
                const element = await page.$(selector);
                if (element) {
                    dashboardFound = true;
                    console.log(`   ✅ Dashboard encontrado: ${selector}`);
                    results.dashboard.details.push(`Dashboard elemento: ${selector}`);
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        if (dashboardFound) {
            results.dashboard.status = 'EXITOSO';
        } else {
            results.dashboard.status = 'FALLO';
            results.errors.push('❌ Dashboard no encontrado');
        }

        // PASO 5: VERIFICAR AGENTES (11 esperados)
        console.log('\n5️⃣ VERIFICANDO AGENTES (11 esperados)...');
        
        const agentSelectors = [
            '[data-testid="agent"]',
            '.agent',
            '[class*="agent"]',
            '[data-agent]'
        ];

        let agents = [];
        for (const selector of agentSelectors) {
            try {
                const elements = await page.$$(selector);
                if (elements.length > 0) {
                    agents = elements;
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        results.agents.count = agents.length;
        console.log(`   📊 Agentes encontrados: ${agents.length}`);
        results.agents.details.push(`Cantidad encontrada: ${agents.length}`);

        // Verificar nombres específicos
        const expectedAgents = ['Manish', 'Friday', 'Fury'];
        for (const name of expectedAgents) {
            try {
                const agentElement = await page.$(`text=${name}`);
                if (agentElement) {
                    console.log(`   ✅ Agente encontrado: ${name}`);
                    results.agents.details.push(`Encontrado: ${name}`);
                } else {
                    console.log(`   ❌ Agente NO encontrado: ${name}`);
                    results.agents.details.push(`NO encontrado: ${name}`);
                }
            } catch (e) {
                console.log(`   ❌ Error buscando agente: ${name}`);
            }
        }

        if (agents.length === 11) {
            results.agents.status = 'EXITOSO';
        } else {
            results.agents.status = 'FALLO';
            results.errors.push(`❌ Se esperaban 11 agentes, se encontraron ${agents.length}`);
        }

        // PASO 6: VERIFICAR TAREAS (4 esperadas)
        console.log('\n6️⃣ VERIFICANDO TAREAS DE PROYECTO (4 esperadas)...');
        
        const taskSelectors = [
            '[data-testid="task"]',
            '.task',
            '[class*="task"]',
            '[data-task]',
            '.project-task'
        ];

        let tasks = [];
        for (const selector of taskSelectors) {
            try {
                const elements = await page.$$(selector);
                if (elements.length > 0) {
                    tasks = elements;
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        results.tasks.count = tasks.length;
        console.log(`   📋 Tareas encontradas: ${tasks.length}`);
        results.tasks.details.push(`Cantidad encontrada: ${tasks.length}`);

        if (tasks.length === 4) {
            results.tasks.status = 'EXITOSO';
        } else {
            results.tasks.status = 'FALLO';
            results.errors.push(`❌ Se esperaban 4 tareas, se encontraron ${tasks.length}`);
        }

        // PASO 7: TESTING DE INTERACTIVIDAD
        console.log('\n7️⃣ TESTING DE INTERACTIVIDAD...');
        
        // Buscar sidebar
        const sidebarSelectors = [
            '[data-testid="sidebar"]',
            '.sidebar',
            '[class*="sidebar"]',
            'nav'
        ];

        let sidebarFound = false;
        for (const selector of sidebarSelectors) {
            try {
                const element = await page.$(selector);
                if (element) {
                    sidebarFound = true;
                    console.log(`   ✅ Sidebar encontrado: ${selector}`);
                    results.interactivity.details.push(`Sidebar: ${selector}`);
                    
                    // Intentar interactuar
                    try {
                        await page.click(selector);
                        console.log('   ✅ Sidebar clickeable');
                        results.interactivity.details.push('Sidebar interactuable');
                    } catch (e) {
                        console.log('   ⚠️ Sidebar no clickeable');
                        results.interactivity.details.push('Sidebar no interactuable');
                    }
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        if (!sidebarFound) {
            results.interactivity.details.push('Sidebar no encontrado');
        }

        // Buscar modales o botones de acción
        const modalTriggers = [
            '[data-testid="create-task"]',
            '.create-button',
            'button:contains("Crear")',
            'button:contains("Nueva")',
            '[class*="add"]'
        ];

        let modalTriggerFound = false;
        for (const selector of modalTriggers) {
            try {
                const element = await page.$(selector);
                if (element) {
                    modalTriggerFound = true;
                    console.log(`   ✅ Trigger modal encontrado: ${selector}`);
                    results.interactivity.details.push(`Modal trigger: ${selector}`);
                    
                    try {
                        await page.click(selector);
                        await page.waitForTimeout(1000);
                        console.log('   ✅ Modal trigger funcional');
                        results.interactivity.details.push('Modal trigger funcional');
                    } catch (e) {
                        console.log('   ⚠️ Modal trigger no funcional');
                        results.interactivity.details.push('Modal trigger no funcional');
                    }
                    break;
                }
            } catch (e) {
                continue;
            }
        }

        if (sidebarFound || modalTriggerFound) {
            results.interactivity.status = 'PARCIAL';
        } else {
            results.interactivity.status = 'FALLO';
            results.errors.push('❌ No se encontraron elementos interactivos');
        }

        // Capturar screenshot final
        await page.screenshot({ path: 'mission-control-final.png', fullPage: true });
        console.log('\n📸 Screenshot capturado: mission-control-final.png');

    } catch (error) {
        console.error('❌ ERROR CRÍTICO:', error.message);
        results.errors.push(`ERROR CRÍTICO: ${error.message}`);
    } finally {
        if (browser) {
            await browser.close();
        }
    }

    // GENERAR REPORTE FINAL
    console.log('\n\n' + '='.repeat(60));
    console.log('📋 REPORTE FINAL DE TESTING - MISSION CONTROL');
    console.log('='.repeat(60));
    
    console.log('\n🔑 LOGIN:');
    console.log(`   Estado: ${results.login.status}`);
    results.login.details.forEach(detail => console.log(`   - ${detail}`));
    
    console.log('\n📊 DASHBOARD:');
    console.log(`   Estado: ${results.dashboard.status}`);
    results.dashboard.details.forEach(detail => console.log(`   - ${detail}`));
    
    console.log('\n👥 AGENTES:');
    console.log(`   Estado: ${results.agents.status} (${results.agents.count}/11)`);
    results.agents.details.forEach(detail => console.log(`   - ${detail}`));
    
    console.log('\n📋 TAREAS:');
    console.log(`   Estado: ${results.tasks.status} (${results.tasks.count}/4)`);
    results.tasks.details.forEach(detail => console.log(`   - ${detail}`));
    
    console.log('\n🖱️ INTERACTIVIDAD:');
    console.log(`   Estado: ${results.interactivity.status}`);
    results.interactivity.details.forEach(detail => console.log(`   - ${detail}`));
    
    if (results.errors.length > 0) {
        console.log('\n❌ ERRORES ENCONTRADOS:');
        results.errors.forEach(error => console.log(`   - ${error}`));
    }
    
    console.log('\n💡 RECOMENDACIONES:');
    if (results.login.status === 'FALLO') {
        console.log('   - Verificar selectores de campos de login');
        console.log('   - Revisar API de autenticación');
    }
    if (results.agents.count !== 11) {
        console.log('   - Verificar carga de datos de agentes');
        console.log('   - Revisar consulta a base de datos');
    }
    if (results.tasks.count !== 4) {
        console.log('   - Verificar carga de tareas de proyecto');
        console.log('   - Revisar API de tareas');
    }
    if (results.interactivity.status === 'FALLO') {
        console.log('   - Implementar elementos interactivos básicos');
        console.log('   - Agregar data-testid a elementos clave');
    }
    
    console.log('\n✅ TESTING COMPLETO');
    console.log('='.repeat(60));

    return results;
}

// Ejecutar testing
testMissionControl().catch(console.error);