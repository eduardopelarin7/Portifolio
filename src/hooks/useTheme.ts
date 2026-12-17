import { useEffect } from 'react';

export type Theme = 'dark';

/** O portfólio utiliza exclusivamente o tema escuro. */
export function useTheme() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return { theme: 'dark' as Theme };
}
