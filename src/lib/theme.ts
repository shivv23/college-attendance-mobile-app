/**
 * Theme management utility
 */

export type Theme = 'light' | 'dark' | 'system';

class ThemeManager {
  private readonly THEME_KEY = 'attendco_theme';

  getTheme(): Theme {
    const stored = localStorage.getItem(this.THEME_KEY) as Theme | null;
    return stored || 'system';
  }

  setTheme(theme: Theme): void {
    localStorage.setItem(this.THEME_KEY, theme);
    this.applyTheme(theme);
  }

  applyTheme(theme: Theme): void {
    const root = document.documentElement;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const isDark = theme === 'dark' || (theme === 'system' && systemPrefersDark);
    
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  initialize(): void {
    const theme = this.getTheme();
    this.applyTheme(theme);

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (this.getTheme() === 'system') {
        this.applyTheme('system');
      }
    });
  }
}

export const themeManager = new ThemeManager();
