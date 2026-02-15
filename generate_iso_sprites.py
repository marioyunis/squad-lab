from PIL import Image, ImageDraw
import os

# Paleta Game Boy Color clásica (4 verdes)
PALETTE = {
    'black': '#0f380f',      # Sombra profunda / contornos
    'dark': '#306230',       # Ropa oscura / sombras
    'mid': '#8bac0f',        # Ropa base / tono medio
    'light': '#9bbc0f'       # Piel / luces / detalles
}

# Convertir a RGB
def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

BLACK = hex_to_rgb(PALETTE['black'])
DARK = hex_to_rgb(PALETTE['dark'])
MID = hex_to_rgb(PALETTE['mid'])
LIGHT = hex_to_rgb(PALETTE['light'])

def create_iso_agent(name, direction):
    """Crear sprite isométrico de agente 32x32"""
    img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Base del sprite isométrico (cuerpo desde vista 3/4)
    # La vista isométrica muestra dos caras: frente y un costado
    
    # Posición base (centrado)
    base_x = 16
    base_y = 28
    
    # === DIBUJO ISOMÉTRICO POR AGENTE ===
    
    if name == 'manish':  # Líder - traje formal
        if direction in ['SE', 'SW']:  # Vista frontal
            # Cabeza
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            # Gorro/auricular
            draw.rectangle([8, 4, 24, 8], fill=DARK, outline=BLACK)
            draw.rectangle([8, 4, 10, 12], fill=BLACK, outline=BLACK)  # Auricular
            # Cuerpo (traje)
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=MID, outline=BLACK)
            # Corbata
            draw.polygon([(14, 18), (18, 18), (16, 24)], fill=DARK, outline=BLACK)
        else:  # NE, NW - Vista trasera/costado
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            draw.rectangle([8, 4, 24, 8], fill=DARK, outline=BLACK)
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=MID, outline=BLACK)
    
    elif name == 'friday':  # AI femenina - elegante, tecnológica
        if direction in ['SE', 'SW']:
            # Cabeza con "halo" digital
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.arc([9, 5, 23, 19], 0, 180, fill=DARK, width=2)  # Halo
            # Cuerpo femenino
            draw.polygon([(11, 17), (21, 17), (23, 28), (9, 28)], fill=MID, outline=BLACK)
            # Detalle holográfico
            draw.line([(13, 20), (13, 24)], fill=DARK, width=1)
        else:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.polygon([(11, 17), (21, 17), (23, 28), (9, 28)], fill=MID, outline=BLACK)
    
    elif name == 'fury':  # Director - autoritario, parche en ojo
        if direction in ['SE', 'SW']:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            # Parche en el ojo derecho
            draw.rectangle([18, 10, 21, 14], fill=BLACK, outline=DARK)
            # Cuerpo robusto
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=DARK, outline=BLACK)
            # Cuello de cuero
            draw.rectangle([12, 17, 20, 20], fill=BLACK, outline=DARK)
        else:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=DARK, outline=BLACK)
    
    elif name == 'jarvis':  # Mayordomo/AI - formal, servicial
        if direction in ['SE', 'SW']:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            # Mono
            draw.polygon([(10, 17), (22, 17), (24, 28), (8, 28)], fill=MID, outline=BLACK)
            # Pajarita
            draw.polygon([(14, 17), (18, 17), (16, 20)], fill=BLACK, outline=BLACK)
            # Gafas
            draw.ellipse([13, 10, 16, 13], outline=BLACK)
            draw.ellipse([16, 10, 19, 13], outline=BLACK)
        else:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.polygon([(10, 17), (22, 17), (24, 28), (8, 28)], fill=MID, outline=BLACK)
    
    elif name == 'loki':  # Trickster - verde, astuto, cuernos
        if direction in ['SE', 'SW']:
            draw.ellipse([11, 8, 21, 18], fill=LIGHT, outline=BLACK)
            # Cuernos
            draw.polygon([(12, 8), (10, 4), (14, 7)], fill=DARK, outline=BLACK)
            draw.polygon([(20, 8), (22, 4), (18, 7)], fill=DARK, outline=BLACK)
            # Traje verde
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
            # Cuello alto
            draw.rectangle([13, 16, 19, 20], fill=BLACK, outline=DARK)
        else:
            draw.ellipse([11, 8, 21, 18], fill=LIGHT, outline=BLACK)
            draw.polygon([(10, 8), (8, 4), (12, 7)], fill=DARK, outline=BLACK)
            draw.polygon([(20, 8), (22, 4), (18, 7)], fill=DARK, outline=BLACK)
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
    
    elif name == 'pepper':  # Ejecutiva - rojo/cobre, elegante
        if direction in ['SE', 'SW']:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            # Pelo rojo largo
            draw.polygon([(11, 7), (21, 7), (23, 14), (9, 14)], fill=DARK, outline=BLACK)
            # Traje ejecutivo
            draw.polygon([(11, 17), (21, 17), (23, 28), (9, 28)], fill=MID, outline=BLACK)
            # Collar
            draw.ellipse([14, 18, 18, 20], outline=DARK)
        else:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.polygon([(11, 7), (21, 7), (23, 14), (9, 14)], fill=DARK, outline=BLACK)
            draw.polygon([(11, 17), (21, 17), (23, 28), (9, 28)], fill=MID, outline=BLACK)
    
    elif name == 'quill':  # Aventurero - chaqueta roja, desenfadado
        if direction in ['SE', 'SW']:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            # Pelo despeinado
            draw.polygon([(10, 6), (16, 3), (22, 6)], fill=DARK, outline=BLACK)
            # Chaqueta roja
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=DARK, outline=BLACK)
            # Camiseta
            draw.polygon([(13, 18), (19, 18), (16, 25)], fill=MID, outline=BLACK)
        else:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            draw.polygon([(10, 6), (16, 3), (22, 6)], fill=DARK, outline=BLACK)
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=DARK, outline=BLACK)
    
    elif name == 'shuri':  # Científica - traje pantera, tecnología
        if direction in ['SE', 'SW']:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            # Trenzas
            draw.rectangle([9, 10, 11, 16], fill=DARK, outline=BLACK)
            draw.rectangle([21, 10, 23, 16], fill=DARK, outline=BLACK)
            # Traje pantera (oscuro)
            draw.polygon([(10, 17), (22, 17), (24, 28), (8, 28)], fill=BLACK, outline=DARK)
            # Collar tribal
            draw.polygon([(14, 17), (18, 17), (16, 20)], fill=MID, outline=BLACK)
        else:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.rectangle([9, 10, 11, 16], fill=DARK, outline=BLACK)
            draw.rectangle([21, 10, 23, 16], fill=DARK, outline=BLACK)
            draw.polygon([(10, 17), (22, 17), (24, 28), (8, 28)], fill=BLACK, outline=DARK)
    
    elif name == 'vision':  # Sintético - rojo, gema en frente
        if direction in ['SE', 'SW']:
            # Cabeza roja
            draw.ellipse([10, 6, 22, 18], fill=MID, outline=BLACK)
            # Gema de la mente
            draw.polygon([(15, 10), (17, 10), (16, 13)], fill=LIGHT, outline=BLACK)
            # Traje verde
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
            # Capa
            draw.polygon([(8, 18), (24, 18), (26, 26), (6, 26)], fill=BLACK, outline=DARK)
        else:
            draw.ellipse([10, 6, 22, 18], fill=MID, outline=BLACK)
            draw.polygon([(10, 18), (22, 18), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
            draw.polygon([(8, 18), (24, 18), (26, 26), (6, 26)], fill=BLACK, outline=DARK)
    
    elif name == 'wanda':  # Bruja - rojo, poder mágico
        if direction in ['SE', 'SW']:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            # Pelo rojo ondulado
            draw.arc([9, 5, 23, 15], 180, 360, fill=DARK, width=3)
            # Vestimenta roja
            draw.polygon([(11, 17), (21, 17), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
            # Tiara
            draw.polygon([(14, 6), (18, 6), (16, 4)], fill=LIGHT, outline=BLACK)
        else:
            draw.ellipse([11, 7, 21, 17], fill=LIGHT, outline=BLACK)
            draw.arc([9, 5, 23, 15], 180, 360, fill=DARK, width=3)
            draw.polygon([(11, 17), (21, 17), (24, 28), (8, 28)], fill=DARK, outline=BLACK)
    
    elif name == 'wong':  # Hechicero - túnica amarilla, librarian
        if direction in ['SE', 'SW']:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            # Cabeza rapada con expresión seria
            # Túnica amarilla
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=MID, outline=BLACK)
            # Cuello
            draw.rectangle([13, 16, 19, 20], fill=DARK, outline=BLACK)
            # Sash/rojo
            draw.line([(11, 22), (21, 22)], fill=DARK, width=2)
        else:
            draw.ellipse([10, 6, 22, 18], fill=LIGHT, outline=BLACK)
            draw.polygon([(9, 18), (23, 18), (25, 28), (7, 28)], fill=MID, outline=BLACK)
    
    return img

def create_iso_desk():
    """Crear escritorio isométrico"""
    img = Image.new('RGBA', (48, 48), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Base del escritorio (vista isométrica)
    # Parte superior
    draw.polygon([
        (24, 8), (44, 18), (24, 28), (4, 18)
    ], fill=MID, outline=BLACK)
    
    # Lado izquierdo
    draw.polygon([
        (4, 18), (24, 28), (24, 40), (4, 30)
    ], fill=DARK, outline=BLACK)
    
    # Lado derecho
    draw.polygon([
        (24, 28), (44, 18), (44, 30), (24, 40)
    ], fill=DARK, outline=BLACK)
    
    # Borde superior
    draw.polygon([
        (24, 10), (42, 18), (24, 26), (6, 18)
    ], fill=LIGHT, outline=BLACK)
    
    return img

def create_iso_chair():
    """Crear silla isométrica"""
    img = Image.new('RGBA', (24, 32), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Asiento
    draw.polygon([
        (12, 16), (20, 20), (12, 24), (4, 20)
    ], fill=MID, outline=BLACK)
    
    # Respaldo
    draw.polygon([
        (4, 20), (12, 16), (12, 8), (4, 12)
    ], fill=DARK, outline=BLACK)
    
    # Patas
    draw.line([(4, 20), (4, 28)], fill=BLACK, width=2)
    draw.line([(12, 24), (12, 30)], fill=BLACK, width=2)
    draw.line([(20, 20), (20, 26)], fill=BLACK, width=2)
    
    return img

def create_iso_computer():
    """Crear computadora isométrica"""
    img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Monitor - base
    draw.polygon([
        (12, 20), (20, 24), (20, 26), (12, 22)
    ], fill=DARK, outline=BLACK)
    
    # Monitor - pantalla
    draw.polygon([
        (10, 12), (22, 18), (22, 24), (10, 18)
    ], fill=BLACK, outline=DARK)
    
    # Pantalla brillante
    draw.polygon([
        (11, 13), (21, 18), (21, 23), (11, 18)
    ], fill=LIGHT, outline=None)
    
    return img

def create_iso_floor_tile():
    """Crear tile de piso con patrón de baldosas"""
    img = Image.new('RGBA', (32, 16), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Baldosa isométrica
    draw.polygon([
        (16, 0), (32, 8), (16, 16), (0, 8)
    ], fill=MID, outline=DARK)
    
    # Patrón interno
    draw.polygon([
        (16, 2), (30, 8), (16, 14), (2, 8)
    ], fill=LIGHT, outline=None)
    
    return img

def create_iso_wall():
    """Crear pared isométrica"""
    img = Image.new('RGBA', (32, 48), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Pared frontal
    draw.rectangle([0, 16, 32, 48], fill=DARK, outline=BLACK)
    
    # Ladrillos pattern
    for y in range(18, 48, 6):
        for x in range(2, 32, 8):
            offset = 4 if (y // 6) % 2 == 0 else 0
            draw.rectangle([x + offset, y, x + offset + 6, y + 4], fill=MID, outline=BLACK)
    
    return img

# Crear todos los sprites
def main():
    output_dir = '/root/.openclaw/workspace/public/sprites'
    os.makedirs(output_dir, exist_ok=True)
    
    agents = ['manish', 'friday', 'fury', 'jarvis', 'loki', 'pepper', 
              'quill', 'shuri', 'vision', 'wanda', 'wong']
    directions = ['NE', 'NW', 'SE', 'SW']
    
    # Generar sprites de agentes
    for agent in agents:
        for direction in directions:
            sprite = create_iso_agent(agent, direction)
            sprite.save(f'{output_dir}/{agent}_{direction.lower()}.png')
        print(f'✓ Sprite generado: {agent} (4 direcciones)')
    
    # Generar muebles
    desk = create_iso_desk()
    desk.save(f'{output_dir}/desk.png')
    print('✓ Escritorio isométrico generado')
    
    chair = create_iso_chair()
    chair.save(f'{output_dir}/chair.png')
    print('✓ Silla isométrica generada')
    
    computer = create_iso_computer()
    computer.save(f'{output_dir}/computer.png')
    print('✓ Computadora isométrica generada')
    
    floor_tile = create_iso_floor_tile()
    floor_tile.save(f'{output_dir}/floor_tile.png')
    print('✓ Tile de piso generado')
    
    wall = create_iso_wall()
    wall.save(f'{output_dir}/wall.png')
    print('✓ Pared isométrica generada')
    
    # Crear spritesheet de muestra
    create_spritesheet(agents, output_dir)
    
    print(f'\n¡Sprites generados en {output_dir}!')

def create_spritesheet(agents, output_dir):
    """Crear un spritesheet de muestra con todos los agentes"""
    # 11 agentes x 4 direcciones = 44 sprites
    # Organizar en grid: 11 columnas x 4 filas
    sheet_width = 11 * 36  # 32px + 4px padding
    sheet_height = 4 * 36
    
    sheet = Image.new('RGBA', (sheet_width, sheet_height), (0, 0, 0, 0))
    directions = ['NE', 'NW', 'SE', 'SW']
    
    for i, agent in enumerate(agents):
        for j, direction in enumerate(directions):
            sprite = create_iso_agent(agent, direction)
            x = i * 36 + 2
            y = j * 36 + 2
            sheet.paste(sprite, (x, y), sprite)
    
    sheet.save(f'{output_dir}/spritesheet_agents.png')
    print('✓ Spritesheet de agentes generado')

if __name__ == '__main__':
    main()
