import type React from 'react';

/**
 * Atrybuty, które pozwalają obsłużyć klikalny kafelek (<div onClick>) jak przycisk:
 * rola dla czytnika ekranu, fokus z klawiatury oraz aktywacja Enter/Spacją.
 * Klawisz wywołuje natywne `click()`, więc działa istniejący onClick (wraz z logowaniem).
 *
 * @param enabled  false = brak zmian (wersja A zachowuje dotychczasowy znacznik)
 * @param pressed  stan zaznaczenia kafelka wyboru (aria-pressed)
 */
export const buttonLike = (enabled: boolean, pressed?: boolean): React.HTMLAttributes<HTMLElement> => {
  if (!enabled) return {};
  return {
    role: 'button',
    tabIndex: 0,
    ...(pressed !== undefined ? { 'aria-pressed': pressed } : {}),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.currentTarget.click();
      }
    },
  };
};
