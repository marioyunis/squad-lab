from PIL import Image, ImageDraw
import os

# Paleta Game Boy Color
PALETTE = {
    'dark': '#0f380f',      # fondo oscuro
    'shadow': '#306230',    # sombras
    'mid': '#8bac0f',       # tono medio
    'light': '#9bbc0f'      # highlights
}

def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

RGB_PALETTE = {k: hex_to_rgb(v) for k, v in PALETTE.items()}

def create_image(width, height, transparent=True):
    if transparent:
        return Image.new('RGBA', (width, height), (0, 0, 0, 0))
    else:
        return Image.new('RGBA', (width, height), RGB_PALETTE['dark'])

def draw_pixel(img, x, y, color_key):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((x, y), RGB_PALETTE[color_key])

def draw_rect(img, x, y, w, h, color_key):
    draw = ImageDraw.Draw(img)
    draw.rectangle([x, y, x+w-1, y+h-1], fill=RGB_PALETTE[color_key])

def draw_iso_cube(img, cx, cy, width, height, depth, top_color='light', side_color='mid', front_color='shadow'):
    """Dibuja un cubo isométrico"""
    draw = ImageDraw.Draw(img)
    
    # Mitades para isometría
    w2 = width // 2
    h2 = height // 2
    d2 = depth // 2
    
    # Cara superior (rombo)
    top_points = [
        (cx, cy - h2),           # arriba
        (cx + w2, cy),           # derecha
        (cx, cy + h2),           # abajo
        (cx - w2, cy)            # izquierda
    ]
    draw.polygon(top_points, fill=RGB_PALETTE[top_color])
    
    # Cara derecha
    right_points = [
        (cx + w2, cy),
        (cx + w2, cy + depth),
        (cx, cy + h2 + depth),
        (cx, cy + h2)
    ]
    draw.polygon(right_points, fill=RGB_PALETTE[side_color])
    
    # Cara izquierda
    left_points = [
        (cx - w2, cy),
        (cx - w2, cy + depth),
        (cx, cy + h2 + depth),
        (cx, cy + h2)
    ]
    draw.polygon(left_points, fill=RGB_PALETTE[front_color])

def draw_iso_rectangle(img, x, y, w, h, d, color_top='light', color_side='mid', color_front='shadow'):
    """Dibuja un rectángulo isométrico simple"""
    draw = ImageDraw.Draw(img)
    
    # Cara superior
    draw.polygon([
        (x + w//2, y),
        (x + w, y + h//4),
        (x + w//2, y + h//2),
        (x, y + h//4)
    ], fill=RGB_PALETTE[color_top])
    
    # Cara derecha
    draw.polygon([
        (x + w, y + h//4),
        (x + w, y + h//4 + d),
        (x + w//2, y + h//2 + d),
        (x + w//2, y + h//2)
    ], fill=RGB_PALETTE[color_side])
    
    # Cara izquierda
    draw.polygon([
        (x, y + h//4),
        (x, y + h//4 + d),
        (x + w//2, y + h//2 + d),
        (x + w//2, y + h//2)
    ], fill=RGB_PALETTE[color_front])

# ============================================
# MOBILIARIO
# ============================================

def create_escritorio():
    """Escritorio isométrico"""
    img = create_image(48, 48)
    
    # Superficie del escritorio
    draw_iso_rectangle(img, 8, 12, 32, 20, 12, 'light', 'mid', 'shadow')
    
    # Patas
    for px, py in [(10, 24), (30, 24), (10, 32), (30, 32)]:
        draw_rect(img, px, py, 4, 12, 'shadow')
    
    return img

def create_silla():
    """Silla giratoria isométrica"""
    img = create_image(32, 48)
    
    # Base
    draw_iso_rectangle(img, 8, 32, 16, 8, 4, 'shadow', 'shadow', 'dark')
    
    # Piston
    draw_rect(img, 14, 24, 4, 8, 'mid')
    
    # Asiento
    draw_iso_rectangle(img, 6, 20, 20, 10, 6, 'light', 'mid', 'shadow')
    
    # Respaldo
    draw_rect(img, 8, 8, 4, 14, 'light')
    draw_rect(img, 20, 8, 4, 14, 'mid')
    
    return img

def create_computadora():
    """Computadora CRT isométrica"""
    img = create_image(32, 40)
    
    # Monitor
    draw_iso_rectangle(img, 6, 8, 20, 16, 10, 'light', 'mid', 'shadow')
    # Pantalla
    draw_iso_rectangle(img, 9, 11, 14, 10, 2, 'dark', 'dark', 'dark')
    
    # Base
    draw_iso_rectangle(img, 10, 24, 12, 6, 4, 'mid', 'shadow', 'shadow')
    
    return img

def create_archivero():
    """Archivero isométrico"""
    img = create_image(40, 56)
    
    # Cuerpo principal
    draw_iso_rectangle(img, 4, 8, 32, 24, 32, 'light', 'mid', 'shadow')
    
    # Cajones
    for i in range(4):
        y = 12 + i * 8
        draw_iso_rectangle(img, 6, y, 28, 6, 30, 'mid', 'shadow', 'dark')
        # Tirador
        draw_rect(img, 18, y + 2, 4, 2, 'light')
    
    return img

def create_planta():
    """Planta de oficina isométrica"""
    img = create_image(32, 48)
    
    # Maceta
    draw_iso_rectangle(img, 8, 28, 16, 10, 8, 'mid', 'shadow', 'dark')
    
    # Tallo
    draw_rect(img, 15, 16, 2, 12, 'shadow')
    
    # Hojas
    positions = [(10, 12), (20, 14), (12, 8), (18, 10), (15, 4)]
    for px, py in positions:
        draw_rect(img, px, py, 4, 4, 'light')
    
    return img

# ============================================
# OFICINA
# ============================================

def create_piso_baldosas():
    """Piso con patrón de baldosas isométrico"""
    img = create_image(64, 64)
    
    for row in range(4):
        for col in range(4):
            x = col * 16 + 8
            y = row * 12 + 8
            color = 'light' if (row + col) % 2 == 0 else 'mid'
            draw_iso_rectangle(img, x, y, 16, 12, 2, color, color, 'shadow')
    
    return img

def create_pared_divisoria():
    """Pared divisoria isométrica"""
    img = create_image(48, 56)
    
    # Pared vertical
    draw_iso_rectangle(img, 8, 4, 32, 40, 8, 'light', 'mid', 'shadow')
    
    # Panel de vidrio/ventana
    draw_rect(img, 12, 12, 24, 20, 'dark')
    
    return img

def create_puerta():
    """Puerta isométrica"""
    img = create_image(40, 56)
    
    # Marco
    draw_iso_rectangle(img, 8, 4, 24, 40, 6, 'mid', 'shadow', 'dark')
    
    # Puerta
    draw_iso_rectangle(img, 10, 8, 20, 34, 4, 'light', 'mid', 'shadow')
    
    # Manija
    draw_rect(img, 14, 24, 3, 2, 'dark')
    
    return img

def create_ventana():
    """Ventana isométrica"""
    img = create_image(40, 48)
    
    # Marco
    draw_iso_rectangle(img, 8, 8, 24, 28, 4, 'light', 'mid', 'shadow')
    
    # Cristal
    draw_iso_rectangle(img, 10, 12, 20, 20, 2, 'dark', 'shadow', 'dark')
    
    # División
    draw_rect(img, 19, 12, 2, 20, 'mid')
    draw_rect(img, 10, 20, 20, 2, 'mid')
    
    return img

# ============================================
# ÍTEMS
# ============================================

def create_carpeta():
    """Carpeta isométrica"""
    img = create_image(24, 24)
    
    # Carpeta
    draw_iso_rectangle(img, 4, 6, 16, 10, 4, 'light', 'mid', 'shadow')
    # Pestaña
    draw_rect(img, 6, 4, 6, 2, 'light')
    
    return img

def create_taza():
    """Taza de café isométrica"""
    img = create_image(20, 24)
    
    # Base
    draw_iso_rectangle(img, 6, 14, 8, 4, 2, 'mid', 'shadow', 'shadow')
    # Taza
    draw_iso_rectangle(img, 5, 8, 10, 6, 4, 'light', 'mid', 'shadow')
    # Asa
    draw_rect(img, 14, 10, 3, 2, 'shadow')
    
    return img

def create_papeles():
    """Papeles isométricos"""
    img = create_image(28, 28)
    
    # Pila de papeles
    for i in range(3):
        offset = i * 2
        draw_iso_rectangle(img, 4 + offset, 6 + offset, 18, 12, 2, 'light', 'mid', 'shadow')
    
    # Líneas de texto
    draw_rect(img, 8, 12, 10, 1, 'shadow')
    draw_rect(img, 8, 15, 8, 1, 'shadow')
    
    return img

def create_telefono():
    """Teléfono isométrico"""
    img = create_image(24, 28)
    
    # Base
    draw_iso_rectangle(img, 6, 14, 12, 6, 3, 'light', 'mid', 'shadow')
    
    # Teclado
    for i in range(3):
        for j in range(3):
            draw_rect(img, 8 + j*3, 16 + i*2, 2, 1, 'dark')
    
    # Auricular
    draw_iso_rectangle(img, 8, 8, 8, 4, 6, 'light', 'mid', 'shadow')
    
    return img

# ============================================
# AGENTES
# ============================================

def create_agente_base(direccion, frame=0):
    """Crea un agente base con 4 direcciones"""
    img = create_image(24, 32)
    draw = ImageDraw.Draw(img)
    
    # Offset de animación
    anim_offset = 1 if frame == 1 else 0
    
    if direccion == 'SE':  # Sureste - de frente/derecha
        # Sombra
        draw_iso_rectangle(img, 4, 24, 16, 6, 2, 'dark', 'dark', 'dark')
        # Piernas
        draw_rect(img, 8, 20 + anim_offset, 3, 6, 'shadow')
        draw_rect(img, 13, 20 - anim_offset, 3, 6, 'mid')
        # Cuerpo
        draw_rect(img, 7, 10, 10, 12, 'light')
        draw_rect(img, 9, 12, 6, 8, 'mid')  # detalle
        # Cabeza
        draw_rect(img, 8, 4, 8, 8, 'light')
        draw_rect(img, 10, 6, 2, 2, 'dark')  # ojo
        
    elif direccion == 'SW':  # Suroeste - de frente/izquierda
        # Sombra
        draw_iso_rectangle(img, 4, 24, 16, 6, 2, 'dark', 'dark', 'dark')
        # Piernas
        draw_rect(img, 8, 20 - anim_offset, 3, 6, 'mid')
        draw_rect(img, 13, 20 + anim_offset, 3, 6, 'shadow')
        # Cuerpo
        draw_rect(img, 7, 10, 10, 12, 'light')
        draw_rect(img, 9, 12, 6, 8, 'mid')
        # Cabeza
        draw_rect(img, 8, 4, 8, 8, 'light')
        draw_rect(img, 12, 6, 2, 2, 'dark')  # ojo
        
    elif direccion == 'NE':  # Noreste - de espalda/derecha
        # Sombra
        draw_iso_rectangle(img, 4, 24, 16, 6, 2, 'dark', 'dark', 'dark')
        # Piernas
        draw_rect(img, 8, 20 + anim_offset, 3, 6, 'shadow')
        draw_rect(img, 13, 20 - anim_offset, 3, 6, 'mid')
        # Cuerpo
        draw_rect(img, 7, 10, 10, 12, 'light')
        # Cabeza
        draw_rect(img, 8, 4, 8, 8, 'light')
        
    elif direccion == 'NW':  # Noroeste - de espalda/izquierda
        # Sombra
        draw_iso_rectangle(img, 4, 24, 16, 6, 2, 'dark', 'dark', 'dark')
        # Piernas
        draw_rect(img, 8, 20 - anim_offset, 3, 6, 'mid')
        draw_rect(img, 13, 20 + anim_offset, 3, 6, 'shadow')
        # Cuerpo
        draw_rect(img, 7, 10, 10, 12, 'light')
        # Cabeza
        draw_rect(img, 8, 4, 8, 8, 'light')
    
    return img

def create_agentes_variados():
    """Crea 11 agentes con diferentes colores/accesorios"""
    agentes = []
    
    # Configuraciones de agentes
    configs = [
        {'name': 'agente_01', 'body': 'light', 'pants': 'shadow'},
        {'name': 'agente_02', 'body': 'mid', 'pants': 'shadow'},
        {'name': 'agente_03', 'body': 'light', 'pants': 'mid'},
        {'name': 'agente_04', 'body': 'shadow', 'pants': 'mid'},
        {'name': 'agente_05', 'body': 'mid', 'pants': 'light'},
        {'name': 'agente_06', 'body': 'light', 'pants': 'light'},
        {'name': 'agente_07', 'body': 'shadow', 'pants': 'dark'},
        {'name': 'agente_08', 'body': 'mid', 'pants': 'shadow'},
        {'name': 'agente_09', 'body': 'light', 'pants': 'shadow'},
        {'name': 'agente_10', 'body': 'shadow', 'pants': 'light'},
        {'name': 'agente_11', 'body': 'mid', 'pants': 'mid'},
    ]
    
    direcciones = ['NE', 'NW', 'SE', 'SW']
    
    for config in configs:
        for dir_name in direcciones:
            for frame in [0, 1]:
                img = create_agente_base(dir_name, frame)
                agentes.append({
                    'name': f"{config['name']}_{dir_name.lower()}_f{frame}",
                    'img': img
                })
    
    return agentes

# ============================================
# GENERACIÓN PRINCIPAL
# ============================================

def main():
    base_path = '/public/sprites-isometric/'
    
    # Crear directorios
    os.makedirs(base_path + 'mobiliario', exist_ok=True)
    os.makedirs(base_path + 'oficina', exist_ok=True)
    os.makedirs(base_path + 'items', exist_ok=True)
    os.makedirs(base_path + 'agents', exist_ok=True)
    
    # Generar mobiliario
    print("Generando mobiliario...")
    create_escritorio().save(base_path + 'mobiliario/escritorio.png')
    create_silla().save(base_path + 'mobiliario/silla.png')
    create_computadora().save(base_path + 'mobiliario/computadora.png')
    create_archivero().save(base_path + 'mobiliario/archivero.png')
    create_planta().save(base_path + 'mobiliario/planta.png')
    
    # Generar elementos de oficina
    print("Generando elementos de oficina...")
    create_piso_baldosas().save(base_path + 'oficina/piso_baldosas.png')
    create_pared_divisoria().save(base_path + 'oficina/pared_divisoria.png')
    create_puerta().save(base_path + 'oficina/puerta.png')
    create_ventana().save(base_path + 'oficina/ventana.png')
    
    # Generar ítems
    print("Generando ítems...")
    create_carpeta().save(base_path + 'items/carpeta.png')
    create_taza().save(base_path + 'items/taza.png')
    create_papeles().save(base_path + 'items/papeles.png')
    create_telefono().save(base_path + 'items/telefono.png')
    
    # Generar agentes
    print("Generando agentes...")
    agentes = create_agentes_variados()
    for agente in agentes:
        agente['img'].save(base_path + f"agents/{agente['name']}.png")
    
    print(f"\n✅ Sprites generados en {base_path}")
    print(f"   - Mobiliario: 5 sprites")
    print(f"   - Oficina: 4 sprites")
    print(f"   - Ítems: 4 sprites")
    print(f"   - Agentes: {len(agentes)} sprites (11 agentes × 4 direcciones × 2 frames)")

if __name__ == '__main__':
    main()
