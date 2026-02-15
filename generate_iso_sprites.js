const { Jimp } = require('jimp');
const fs = require('fs');
const path = require('path');

// Paleta Game Boy Color clásica (4 verdes)
const PALETTE = {
    black: 0x0f380fff,    // Sombra profunda / contornos
    dark: 0x306230ff,     // Ropa oscura / sombras  
    mid: 0x8bac0fff,      // Ropa base / tono medio
    light: 0x9bbc0fff     // Piel / luces / detalles
};

const BLACK = PALETTE.black;
const DARK = PALETTE.dark;
const MID = PALETTE.mid;
const LIGHT = PALETTE.light;
const TRANSPARENT = 0x00000000;

// Función para crear imagen transparente
async function createImage(width, height) {
    return new Jimp({ width, height, color: TRANSPARENT });
}

// Función para dibujar pixel
function setPixel(img, x, y, color) {
    if (x >= 0 && x < img.width && y >= 0 && y < img.height) {
        img.setPixelColor(color, x, y);
    }
}

// Dibujar círculo relleno
function drawCircle(img, cx, cy, r, color, outline) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
            const dx = x - cx;
            const dy = y - cy;
            if (dx * dx + dy * dy <= r * r) {
                setPixel(img, x, y, color);
            }
        }
    }
    // Outline
    if (outline) {
        for (let angle = 0; angle < Math.PI * 2; angle += 0.05) {
            const x = Math.round(cx + r * Math.cos(angle));
            const y = Math.round(cy + r * Math.sin(angle));
            setPixel(img, x, y, outline);
        }
    }
}

// Dibujar rectángulo
function drawRect(img, x, y, w, h, color, outline) {
    for (let py = y; py < y + h; py++) {
        for (let px = x; px < x + w; px++) {
            setPixel(img, px, py, color);
        }
    }
    if (outline) {
        for (let px = x; px < x + w; px++) {
            setPixel(img, px, y, outline);
            setPixel(img, px, y + h - 1, outline);
        }
        for (let py = y; py < y + h; py++) {
            setPixel(img, x, py, outline);
            setPixel(img, x + w - 1, py, outline);
        }
    }
}

// Dibujar polígono
function drawPolygon(img, points, color, outline) {
    // Rellenar (algoritmo simple de scanline)
    const minY = Math.min(...points.map(p => p.y));
    const maxY = Math.max(...points.map(p => p.y));
    
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        const intersections = [];
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            if ((p1.y <= y && p2.y > y) || (p2.y <= y && p1.y > y)) {
                const x = p1.x + (y - p1.y) * (p2.x - p1.x) / (p2.y - p1.y);
                intersections.push(x);
            }
        }
        intersections.sort((a, b) => a - b);
        for (let i = 0; i < intersections.length; i += 2) {
            for (let x = Math.floor(intersections[i]); x <= Math.ceil(intersections[i + 1]); x++) {
                setPixel(img, x, y, color);
            }
        }
    }
    
    // Outline
    if (outline) {
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            drawLine(img, p1.x, p1.y, p2.x, p2.y, outline);
        }
    }
}

// Dibujar línea (Bresenham)
function drawLine(img, x1, y1, x2, y2, color) {
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    x2 = Math.round(x2);
    y2 = Math.round(y2);
    
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;
    
    while (true) {
        setPixel(img, x1, y1, color);
        if (x1 === x2 && y1 === y2) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
            err -= dy;
            x1 += sx;
        }
        if (e2 < dx) {
            err += dx;
            y1 += sy;
        }
    }
}

// Crear sprite isométrico de agente
async function createIsoAgent(name, direction) {
    const img = await createImage(32, 32);
    
    // === DIBUJO ISOMÉTRICO POR AGENTE ===
    
    if (name === 'manish') {  // Líder - traje formal
        if (direction === 'SE' || direction === 'SW') {
            // Cabeza
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            // Gorro/auricular
            drawRect(img, 8, 4, 16, 4, DARK, BLACK);
            drawRect(img, 8, 4, 2, 8, BLACK, BLACK);
            // Cuerpo (traje)
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], MID, BLACK);
            // Corbata
            drawPolygon(img, [{x:14, y:18}, {x:18, y:18}, {x:16, y:24}], DARK, BLACK);
        } else {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            drawRect(img, 8, 4, 16, 4, DARK, BLACK);
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], MID, BLACK);
        }
    }
    else if (name === 'friday') {  // AI femenina
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            // Halo digital
            drawCircle(img, 16, 12, 8, DARK, null);
            drawCircle(img, 16, 12, 7, TRANSPARENT, DARK);
            // Cuerpo
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:23, y:28}, {x:9, y:28}], MID, BLACK);
            drawLine(img, 13, 20, 13, 24, DARK);
        } else {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:23, y:28}, {x:9, y:28}], MID, BLACK);
        }
    }
    else if (name === 'fury') {  // Director - parche
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            // Parche en ojo derecho
            drawRect(img, 18, 10, 3, 4, BLACK, DARK);
            // Cuerpo robusto
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], DARK, BLACK);
            // Cuello
            drawRect(img, 12, 17, 8, 3, BLACK, DARK);
        } else {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], DARK, BLACK);
        }
    }
    else if (name === 'jarvis') {  // Mayordomo
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            // Mono
            drawPolygon(img, [{x:10, y:17}, {x:22, y:17}, {x:24, y:28}, {x:8, y:28}], MID, BLACK);
            // Pajarita
            drawPolygon(img, [{x:14, y:17}, {x:18, y:17}, {x:16, y:20}], BLACK, BLACK);
            // Gafas
            drawCircle(img, 14, 11, 2, TRANSPARENT, BLACK);
            drawCircle(img, 18, 11, 2, TRANSPARENT, BLACK);
        } else {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            drawPolygon(img, [{x:10, y:17}, {x:22, y:17}, {x:24, y:28}, {x:8, y:28}], MID, BLACK);
        }
    }
    else if (name === 'loki') {  // Trickster - cuernos
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 13, 5, LIGHT, BLACK);
            // Cuernos
            drawPolygon(img, [{x:12, y:8}, {x:10, y:4}, {x:14, y:7}], DARK, BLACK);
            drawPolygon(img, [{x:20, y:8}, {x:22, y:4}, {x:18, y:7}], DARK, BLACK);
            // Traje verde
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
            // Cuello alto
            drawRect(img, 13, 16, 6, 4, BLACK, DARK);
        } else {
            drawCircle(img, 16, 13, 5, LIGHT, BLACK);
            drawPolygon(img, [{x:10, y:8}, {x:8, y:4}, {x:12, y:7}], DARK, BLACK);
            drawPolygon(img, [{x:20, y:8}, {x:22, y:4}, {x:18, y:7}], DARK, BLACK);
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
        }
    }
    else if (name === 'pepper') {  // Ejecutiva
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            // Pelo rojo
            drawPolygon(img, [{x:11, y:7}, {x:21, y:7}, {x:23, y:14}, {x:9, y:14}], DARK, BLACK);
            // Traje
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:23, y:28}, {x:9, y:28}], MID, BLACK);
            // Collar
            drawCircle(img, 16, 19, 2, TRANSPARENT, DARK);
        } else {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            drawPolygon(img, [{x:11, y:7}, {x:21, y:7}, {x:23, y:14}, {x:9, y:14}], DARK, BLACK);
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:23, y:28}, {x:9, y:28}], MID, BLACK);
        }
    }
    else if (name === 'quill') {  // Aventurero
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            // Pelo despeinado
            drawPolygon(img, [{x:10, y:6}, {x:16, y:3}, {x:22, y:6}], DARK, BLACK);
            // Chaqueta
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], DARK, BLACK);
            // Camiseta
            drawPolygon(img, [{x:13, y:18}, {x:19, y:18}, {x:16, y:25}], MID, BLACK);
        } else {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            drawPolygon(img, [{x:10, y:6}, {x:16, y:3}, {x:22, y:6}], DARK, BLACK);
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], DARK, BLACK);
        }
    }
    else if (name === 'shuri') {  // Científica
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            // Trenzas
            drawRect(img, 9, 10, 2, 6, DARK, BLACK);
            drawRect(img, 21, 10, 2, 6, DARK, BLACK);
            // Traje pantera
            drawPolygon(img, [{x:10, y:17}, {x:22, y:17}, {x:24, y:28}, {x:8, y:28}], BLACK, DARK);
            // Collar
            drawPolygon(img, [{x:14, y:17}, {x:18, y:17}, {x:16, y:20}], MID, BLACK);
        } else {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            drawRect(img, 9, 10, 2, 6, DARK, BLACK);
            drawRect(img, 21, 10, 2, 6, DARK, BLACK);
            drawPolygon(img, [{x:10, y:17}, {x:22, y:17}, {x:24, y:28}, {x:8, y:28}], BLACK, DARK);
        }
    }
    else if (name === 'vision') {  // Sintético
        if (direction === 'SE' || direction === 'SW') {
            // Cabeza roja
            drawCircle(img, 16, 12, 6, MID, BLACK);
            // Gema
            drawPolygon(img, [{x:15, y:10}, {x:17, y:10}, {x:16, y:13}], LIGHT, BLACK);
            // Traje
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
            // Capa
            drawPolygon(img, [{x:8, y:18}, {x:24, y:18}, {x:26, y:26}, {x:6, y:26}], BLACK, DARK);
        } else {
            drawCircle(img, 16, 12, 6, MID, BLACK);
            drawPolygon(img, [{x:10, y:18}, {x:22, y:18}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
            drawPolygon(img, [{x:8, y:18}, {x:24, y:18}, {x:26, y:26}, {x:6, y:26}], BLACK, DARK);
        }
    }
    else if (name === 'wanda') {  // Bruja
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            // Pelo rojo
            drawCircle(img, 16, 10, 7, DARK, null);
            drawCircle(img, 16, 10, 6, TRANSPARENT, DARK);
            // Vestimenta
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
            // Tiara
            drawPolygon(img, [{x:14, y:6}, {x:18, y:6}, {x:16, y:4}], LIGHT, BLACK);
        } else {
            drawCircle(img, 16, 12, 5, LIGHT, BLACK);
            drawCircle(img, 16, 10, 7, DARK, null);
            drawCircle(img, 16, 10, 6, TRANSPARENT, DARK);
            drawPolygon(img, [{x:11, y:17}, {x:21, y:17}, {x:24, y:28}, {x:8, y:28}], DARK, BLACK);
        }
    }
    else if (name === 'wong') {  // Hechicero
        if (direction === 'SE' || direction === 'SW') {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            // Túnica
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], MID, BLACK);
            // Cuello
            drawRect(img, 13, 16, 6, 4, DARK, BLACK);
            // Sash
            drawLine(img, 11, 22, 21, 22, DARK);
        } else {
            drawCircle(img, 16, 12, 6, LIGHT, BLACK);
            drawPolygon(img, [{x:9, y:18}, {x:23, y:18}, {x:25, y:28}, {x:7, y:28}], MID, BLACK);
        }
    }
    
    return img;
}

// Crear escritorio isométrico
async function createIsoDesk() {
    const img = await createImage(48, 48);
    
    // Parte superior
    drawPolygon(img, [
        {x:24, y:8}, {x:44, y:18}, {x:24, y:28}, {x:4, y:18}
    ], MID, BLACK);
    
    // Lado izquierdo
    drawPolygon(img, [
        {x:4, y:18}, {x:24, y:28}, {x:24, y:40}, {x:4, y:30}
    ], DARK, BLACK);
    
    // Lado derecho
    drawPolygon(img, [
        {x:24, y:28}, {x:44, y:18}, {x:44, y:30}, {x:24, y:40}
    ], DARK, BLACK);
    
    // Borde superior
    drawPolygon(img, [
        {x:24, y:10}, {x:42, y:18}, {x:24, y:26}, {x:6, y:18}
    ], LIGHT, BLACK);
    
    return img;
}

// Crear silla isométrica
async function createIsoChair() {
    const img = await createImage(24, 32);
    
    // Asiento
    drawPolygon(img, [
        {x:12, y:16}, {x:20, y:20}, {x:12, y:24}, {x:4, y:20}
    ], MID, BLACK);
    
    // Respaldo
    drawPolygon(img, [
        {x:4, y:20}, {x:12, y:16}, {x:12, y:8}, {x:4, y:12}
    ], DARK, BLACK);
    
    // Patas
    drawLine(img, 4, 20, 4, 28, BLACK);
    drawLine(img, 12, 24, 12, 30, BLACK);
    drawLine(img, 20, 20, 20, 26, BLACK);
    
    return img;
}

// Crear computadora
async function createIsoComputer() {
    const img = await createImage(32, 32);
    
    // Monitor base
    drawPolygon(img, [
        {x:12, y:20}, {x:20, y:24}, {x:20, y:26}, {x:12, y:22}
    ], DARK, BLACK);
    
    // Monitor pantalla
    drawPolygon(img, [
        {x:10, y:12}, {x:22, y:18}, {x:22, y:24}, {x:10, y:18}
    ], BLACK, DARK);
    
    // Pantalla brillante
    drawPolygon(img, [
        {x:11, y:13}, {x:21, y:18}, {x:21, y:23}, {x:11, y:18}
    ], LIGHT, null);
    
    return img;
}

// Crear tile de piso
async function createIsoFloorTile() {
    const img = await createImage(32, 16);
    
    // Baldosa
    drawPolygon(img, [
        {x:16, y:0}, {x:32, y:8}, {x:16, y:16}, {x:0, y:8}
    ], MID, DARK);
    
    // Patrón interno
    drawPolygon(img, [
        {x:16, y:2}, {x:30, y:8}, {x:16, y:14}, {x:2, y:8}
    ], LIGHT, null);
    
    return img;
}

// Crear pared
async function createIsoWall() {
    const img = await createImage(32, 48);
    
    // Pared base
    drawRect(img, 0, 16, 32, 32, DARK, BLACK);
    
    // Ladrillos
    for (let y = 18; y < 48; y += 6) {
        for (let x = 2; x < 32; x += 8) {
            const offset = ((y - 18) / 6) % 2 === 0 ? 0 : 4;
            if (x + offset + 6 < 32) {
                drawRect(img, x + offset, y, 6, 4, MID, BLACK);
            }
        }
    }
    
    return img;
}

// Crear spritesheet
async function createSpritesheet(agents, outputDir) {
    const cols = 11;
    const rows = 4;
    const cellSize = 36;
    const sheetWidth = cols * cellSize;
    const sheetHeight = rows * cellSize;
    
    const sheet = await createImage(sheetWidth, sheetHeight);
    const directions = ['NE', 'NW', 'SE', 'SW'];
    
    for (let i = 0; i < agents.length; i++) {
        for (let j = 0; j < directions.length; j++) {
            const sprite = await createIsoAgent(agents[i], directions[j]);
            const x = i * cellSize + 2;
            const y = j * cellSize + 2;
            
            // Pegar sprite
            for (let py = 0; py < 32; py++) {
                for (let px = 0; px < 32; px++) {
                    const color = sprite.getPixelColor(px, py);
                    if (color !== TRANSPARENT) {
                        setPixel(sheet, x + px, y + py, color);
                    }
                }
            }
        }
    }
    
    await sheet.write(path.join(outputDir, 'spritesheet_agents.png'));
    console.log('✓ Spritesheet de agentes generado');
}

// Función principal
async function main() {
    const outputDir = '/root/.openclaw/workspace/public/sprites';
    fs.mkdirSync(outputDir, { recursive: true });
    
    const agents = ['manish', 'friday', 'fury', 'jarvis', 'loki', 'pepper', 
                    'quill', 'shuri', 'vision', 'wanda', 'wong'];
    const directions = ['NE', 'NW', 'SE', 'SW'];
    
    // Generar sprites de agentes
    for (const agent of agents) {
        for (const direction of directions) {
            const sprite = await createIsoAgent(agent, direction);
            await sprite.write(path.join(outputDir, `${agent}_${direction.toLowerCase()}.png`));
        }
        console.log(`✓ Sprite generado: ${agent} (4 direcciones)`);
    }
    
    // Generar muebles
    const desk = await createIsoDesk();
    await desk.write(path.join(outputDir, 'desk.png'));
    console.log('✓ Escritorio isométrico generado');
    
    const chair = await createIsoChair();
    await chair.write(path.join(outputDir, 'chair.png'));
    console.log('✓ Silla isométrica generada');
    
    const computer = await createIsoComputer();
    await computer.write(path.join(outputDir, 'computer.png'));
    console.log('✓ Computadora isométrica generada');
    
    const floorTile = await createIsoFloorTile();
    await floorTile.write(path.join(outputDir, 'floor_tile.png'));
    console.log('✓ Tile de piso generado');
    
    const wall = await createIsoWall();
    await wall.write(path.join(outputDir, 'wall.png'));
    console.log('✓ Pared isométrica generada');
    
    // Crear spritesheet
    await createSpritesheet(agents, outputDir);
    
    console.log(`\n¡Sprites generados en ${outputDir}!`);
    
    // Listar archivos
    const files = fs.readdirSync(outputDir);
    console.log(`\nTotal archivos: ${files.length}`);
}

main().catch(console.error);
