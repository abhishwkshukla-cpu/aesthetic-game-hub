import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

function detectIsNightByTime() {
  const hour = new Date().getHours();
  // Night: 6 PM (18) to 6 AM (6)
  return hour >= 18 || hour < 6;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('aetherplay_theme');
    if (saved === 'day' || saved === 'night') return saved;
    return detectIsNightByTime() ? 'night' : 'day';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'night' ? 'day' : 'night';
      localStorage.setItem('aetherplay_theme', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, isNight: theme === 'night', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
