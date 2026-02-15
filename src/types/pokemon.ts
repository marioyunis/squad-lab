/**
 * Pokémon Sprite Types - Estilo GBC
 * Zimplifai
 */

// Información de un sprite
export interface PokemonSprite {
  id: string;
  name: string;
  type: 'normal' | 'fire' | 'water' | 'grass' | 'electric' | 'ice' | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug' | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy';
  imageUrl: string;
  width: number;
  height: number;
  frames: number; // Número de frames de animación
  frameDuration: number; // ms por frame
}

// Paleta de colores GBC
export interface GBCPalette {
  name: string;
  light: string;
  midLight: string;
  midDark: string;
  dark: string;
}

// Paleta estándar de Game Boy Color (verde clásico)
export const GBC_CLASSIC_PALETTE: GBCPalette = {
  name: 'classic',
  light: '#9BBC0F',
  midLight: '#8BAC0F',
  midDark: '#306230',
  dark: '#0F380F'
};

// Paleta alternativa (azul)
export const GBC_BLUE_PALETTE: GBCPalette = {
  name: 'blue',
  light: '#A0C0FF',
  midLight: '#6080F0',
  midDark: '#3040A0',
  dark: '#081020'
};

// Paleta alternativa (rojo)
export const GBC_RED_PALETTE: GBCPalette = {
  name: 'red',
  light: '#FFB0A0',
  midLight: '#F06050',
  midDark: '#A03020',
  dark: '#200808'
};

// Configuración de animación
export interface SpriteAnimation {
  id: string;
  name: string;
  frames: string[]; // URLs de los frames
  loop: boolean;
  speed: number; // ms por frame
}
