// src/theme.ts
// Paleta de colores institucional — IUSH (Institución Universitaria Salazar y Herrera)

export const colors = {
  // Primarios IUSH
  primary:       '#1B2A6B',   // Azul institucional
  primaryLight:  '#2E4099',   // Azul claro
  primaryDark:   '#111B47',   // Azul oscuro

  // Secundario IUSH
  secondary:     '#C0272D',   // Rojo institucional
  secondaryLight:'#E03A40',   // Rojo claro

  // Fondos
  bgDark:        '#0F1119',
  bgCard:        '#1A2035',
  bgCardBorder:  '#2A3050',

  // Texto
  textPrimary:   '#FFFFFF',
  textSecondary: '#A0AABF',
  textMuted:     '#6B7A9A',

  // Estados
  success:       '#22C55E',
  successBg:     '#F0FDF4',
  successBorder: '#22C55E',
  error:         '#EF4444',
  errorBg:       '#FEF2F2',
  errorBorder:   '#EF4444',
  warning:       '#F59E0B',

  // Aliases para compatibilidad con código existente
  purple:        '#1B2A6B',
  purpleLight:   '#2E4099',
  purpleDark:    '#111B47',
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const radius = {
  sm:  8,
  md:  12,
  lg:  16,
  xl:  20,
  full: 9999,
};

export const fontSize = {
  xs:   12,
  sm:   14,
  md:   16,
  lg:   20,
  xl:   24,
  xxl:  32,
  xxxl: 48,
};

export const fonts = {
  regular:   'Poppins_400Regular',
  semibold:  'Poppins_600SemiBold',
  bold:      'Poppins_700Bold',
  black:     'Poppins_900Black',
};

export const defaultTextStyle = {
  fontFamily: 'Poppins_400Regular',
};