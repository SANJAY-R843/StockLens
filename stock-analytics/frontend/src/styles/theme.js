/**
 * StockLens Professional Theme
 * Glassmorphic dark theme with neon accents
 */

export const theme = {
  colors: {
    // Base colors
    background: {
      primary: '#0a0e17',
      secondary: '#111827',
      tertiary: '#1a1f2e',
      card: 'rgba(17, 24, 39, 0.8)',
      glass: 'rgba(255, 255, 255, 0.05)',
    },
    
    // Top-level convenience colors
    background: '#0a0e17',
    card: 'rgba(17, 24, 39, 0.8)',
    border: 'rgba(255, 255, 255, 0.1)',
    hover: 'rgba(255, 255, 255, 0.08)',
    success: '#10b981',
    danger: '#ef4444',
    warning: '#f59e0b',
    
    // Accent colors
    accent: '#6366f1',
    accentColors: {
      primary: '#6366f1',    // Indigo
      secondary: '#8b5cf6',  // Purple
      success: '#10b981',    // Green
      danger: '#ef4444',     // Red
      warning: '#f59e0b',    // Amber
      info: '#3b82f6',       // Blue
      cyan: '#00d9ff',       // Cyan (legacy)
    },
    
    // Text colors
    text: {
      primary: '#f9fafb',
      secondary: '#9ca3af',
      muted: '#6b7280',
    },
    
    // Chart colors
    chart: {
      bullish: '#10b981',
      bearish: '#ef4444',
      neutral: '#6b7280',
      volume: 'rgba(99, 102, 241, 0.5)',
    },
    
    // Gradients
    gradients: {
      primary: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
      success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      danger: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      card: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
      gold: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    }
  },
  
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.5)',
    md: '0 4px 6px rgba(0, 0, 0, 0.5)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.5)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.5)',
    glow: {
      primary: '0 0 20px rgba(99, 102, 241, 0.5)',
      success: '0 0 20px rgba(16, 185, 129, 0.5)',
      danger: '0 0 20px rgba(239, 68, 68, 0.5)',
      cyan: '0 0 20px rgba(0, 217, 255, 0.5)',
    }
  },
  
  blur: {
    sm: 'blur(4px)',
    md: 'blur(8px)',
    lg: 'blur(16px)',
  },
  
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    xxl: '24px',
    full: '9999px',
  },
  
  animation: {
    fast: '150ms ease',
    normal: '300ms ease',
    slow: '500ms ease',
  },
  
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  
  fontSize: {
    xs: '10px',
    sm: '12px',
    md: '14px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
  },
  
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    xxl: '1536px',
  }
};

// Common component styles
export const commonStyles = {
  card: {
    background: theme.colors.background.card,
    backdropFilter: theme.blur.md,
    borderRadius: theme.borderRadius.xl,
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: theme.spacing.lg,
  },
  
  glassCard: {
    background: theme.colors.background.glass,
    backdropFilter: theme.blur.lg,
    borderRadius: theme.borderRadius.xl,
    border: '1px solid rgba(255, 255, 255, 0.08)',
    padding: theme.spacing.lg,
  },
  
  button: {
    primary: {
      background: theme.colors.gradients.primary,
      color: '#fff',
      border: 'none',
      borderRadius: theme.borderRadius.md,
      padding: '10px 20px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: theme.animation.normal,
    },
    secondary: {
      background: 'transparent',
      color: theme.colors.accent.primary,
      border: `1px solid ${theme.colors.accent.primary}`,
      borderRadius: theme.borderRadius.md,
      padding: '10px 20px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: theme.animation.normal,
    },
    ghost: {
      background: 'rgba(99, 102, 241, 0.1)',
      color: theme.colors.accent.primary,
      border: 'none',
      borderRadius: theme.borderRadius.md,
      padding: '10px 20px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: theme.animation.normal,
    }
  },
  
  input: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: theme.borderRadius.md,
    color: theme.colors.text.primary,
    padding: '12px 16px',
    fontSize: theme.fontSize.md,
    outline: 'none',
    transition: theme.animation.normal,
  }
};

export default theme;
