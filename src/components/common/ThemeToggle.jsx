import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

function ThemeToggle({ variant = 'default', showLabel = false, className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to night mode';
  const textLabel = isDark ? 'Light' : 'Night';

  const variantClass =
    variant === 'compact'
      ? 'theme-toggle-btn--compact'
      : variant === 'mobile'
      ? 'theme-toggle-btn--mobile'
      : '';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle-btn ${variantClass} ${className}`.trim()}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </span>
      {showLabel && <span>{textLabel}</span>}
    </button>
  );
}

export default ThemeToggle;
