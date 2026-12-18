import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 768px)';
const STANDALONE_QUERY = '(display-mode: standalone)';

function checkCompactAvatarMode(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const isStandaloneNavigator =
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

  if (typeof window.matchMedia !== 'function') {
    return isStandaloneNavigator;
  }

  return (
    window.matchMedia(MOBILE_QUERY).matches ||
    window.matchMedia(STANDALONE_QUERY).matches ||
    isStandaloneNavigator
  );
}

export function useCompactAvatarMode(): boolean {
  const [isCompactMode, setIsCompactMode] = useState<boolean>(checkCompactAvatarMode);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mobileMql = window.matchMedia(MOBILE_QUERY);
    const standaloneMql = window.matchMedia(STANDALONE_QUERY);

    const handleChange = () => {
      setIsCompactMode(checkCompactAvatarMode());
    };

    if (typeof mobileMql.addEventListener === 'function') {
      mobileMql.addEventListener('change', handleChange);
      standaloneMql.addEventListener('change', handleChange);
      return () => {
        mobileMql.removeEventListener('change', handleChange);
        standaloneMql.removeEventListener('change', handleChange);
      };
    }

    mobileMql.addListener(handleChange);
    standaloneMql.addListener(handleChange);
    return () => {
      mobileMql.removeListener(handleChange);
      standaloneMql.removeListener(handleChange);
    };
  }, []);

  return isCompactMode;
}
