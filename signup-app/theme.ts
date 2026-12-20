export const colors = {
  // Primary gradient colors (Original cyan/teal theme)
  primary: {
    main: '#119CA4',
    light: '#10A2C4',
    dark: '#0A7BB3',
    gradient: ['#0A7BB3', '#10A2C4', '#088EBB'] as const,
  },
  
  // Accent colors
  accent: {
    blue: '#1486E4',
    cyan: '#0AC5CF',
    gradient: ['#1486E4', '#0AC5CF'] as const,
  },
  
  // Card/Background
  card: {
    bg: '#FFFFFF',
    bgLight: '#F9FAFB',
    gradient: ['#DDE3E7', '#EAEFF2', '#FFFFFF', '#FFFFFF'] as const,
  },
  
  // Status colors
  success: {
    bg: '#ECFDF5',
    border: '#10B981',
    text: '#047857',
  },
  error: {
    bg: '#FEF2F2',
    border: '#EF4444',
    text: '#DC2626',
  },
  
  // Neutral colors
  neutral: {
    white: '#FFFFFF',
    lightest: '#F9FAFB',
    lighter: '#F3F4F6',
    light: '#E5E7EB',
    medium: '#D1D5DB',
    dark: '#6B7280',
    darker: '#4B5563',
    darkest: '#374151',
    black: '#1F2937',
  },
  
  // Input colors (Light theme - original)
  input: {
    bg: '#F1F3F5',
    bgFocus: '#FFFFFF',
    placeholder: '#8B9199',
    text: '#374151',
    border: 'transparent',
    borderFocus: '#119CA4',
    errorBg: '#FEF2F2',
    errorBorder: '#EF4444',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 27,
  round: 50,
};

export const fontSize = {
  xs: 12,
  sm: 13,
  base: 14,
  md: 15,
  lg: 16,
  xl: 18,
  xxl: 20,
  title: 32,
  hero: 38,
};

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 12,
  },
  button: {
    shadowColor: '#0D9ED8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  input: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
};
