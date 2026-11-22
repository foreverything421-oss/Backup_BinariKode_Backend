import { createContext, useContext, useState, useLayoutEffect } from 'react';

const ThemeContext = createContext({
  theme: 'light',
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

const applyThemeToDOM = (themeName) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;
  if (themeName === 'dark') {
    root.classList.add('dark');
    if (body) body.classList.add('dark');
  } else {
    root.classList.remove('dark');
    if (body) body.classList.remove('dark');
  }
  root.setAttribute('data-theme', themeName);
  try {
    localStorage.setItem('binarikode-theme', themeName);
  } catch (e) {
    // ignore storage access errors
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    try {
      const stored = localStorage.getItem('binarikode-theme');
      if (stored === 'dark') {
        applyThemeToDOM('dark');
        return 'dark';
      }
      if (stored === 'light') {
        applyThemeToDOM('light');
        return 'light';
      }
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyThemeToDOM('dark');
        return 'dark';
      }
    } catch {
      // fallback
    }
    applyThemeToDOM('light');
    return 'light';
  });

  useLayoutEffect(() => {
    applyThemeToDOM(theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      applyThemeToDOM(next);
      return next;
    });
  };

  const setTheme = (newTheme) => {
    if (newTheme === 'dark' || newTheme === 'light') {
      applyThemeToDOM(newTheme);
      setThemeState(newTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
