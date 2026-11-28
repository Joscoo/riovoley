import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useStaffPanelSection = (menuItems, aliases) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSection = searchParams.get('section');
  const activeItem = menuItems.find((item) => item.id === (aliases.get(requestedSection) || requestedSection))
    || menuItems[0];

  const selectSection = useCallback((id) => {
    const section = aliases.get(id) || id;
    if (section === activeItem.id || !menuItems.some((item) => item.id === section)) return;

    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (section === menuItems[0].id) next.delete('section');
      else next.set('section', section);
      return next;
    });
  }, [activeItem.id, aliases, menuItems, setSearchParams]);

  useEffect(() => {
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  }, [activeItem.id]);

  return { activeItem, selectSection, hasDirectLink: searchParams.has('section') };
};
