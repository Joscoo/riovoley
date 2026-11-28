import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { cn } from '../../../lib/cn';
import { FaBars, FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';

const normalizeRoleToken = (value = '') => value.toString().trim().toLowerCase();

const resolveVariantFromRole = (roleValue = '') => {
  const normalizedRole = normalizeRoleToken(roleValue);

  if (['administrador', 'admin'].includes(normalizedRole)) return 'admin';
  if (normalizedRole === 'entrenador') return 'trainer';
  if (['estudiante', 'usuario'].includes(normalizedRole)) return 'student';
  return null;
};

const RoleSidebar = ({
  variant = 'admin',
  title,
  roleLabel,
  badgeLabel,
  avatarIcon,
  menuItems,
  activeSection,
  onSectionChange,
  showDescriptions = true,
  className,
  as = 'nav'
}) => {
  const WrapperTag = as;
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const mobileMenuButtonRef = useRef(null);
  const mobileOverlayRef = useRef(null);

  const closeMobileMenu = useCallback(({ restoreFocus = true } = {}) => {
    if (mobileOverlayRef.current?.contains(document.activeElement)) {
      document.activeElement?.blur();
    }

    setIsMobileOpen(false);

    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        mobileMenuButtonRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        closeMobileMenu({ restoreFocus: false });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [closeMobileMenu]);

  useEffect(() => {
    if (!isMobileOpen) return undefined;

    const controls = () => Array.from(mobileOverlayRef.current?.querySelectorAll('button:not([disabled])') || []);
    controls()[0]?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu();
      } else if (event.key === 'Tab') {
        const buttons = controls();
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [closeMobileMenu, isMobileOpen]);

  const variantStyles = {
    admin: {
      badge: 'from-rv-deepBlue to-blue-800 shadow-lg',
      active: 'border-rv-gold/60 bg-rv-gold/15 text-rv-gold shadow-rv-gold',
      activeDescription: 'text-slate-100',
      roleLabel: 'text-rv-gold'
    },
    trainer: {
      badge: 'from-rv-gold to-amber-400 text-rv-dark shadow-rv-gold',
      active: 'border-rv-gold/60 bg-rv-gold/15 text-rv-gold shadow-rv-gold',
      activeDescription: 'text-slate-100',
      roleLabel: 'text-rv-gold'
    },
    student: {
      badge: 'from-blue-600 to-blue-700 shadow-[0_6px_18px_rgba(0,123,255,0.35)]',
      active: 'border-rv-gold/60 bg-rv-gold/15 text-rv-gold shadow-rv-gold',
      activeDescription: 'text-slate-100',
      roleLabel: 'text-rv-gold'
    }
  };

  const variantFromRole = resolveVariantFromRole(roleLabel) || resolveVariantFromRole(badgeLabel);
  const effectiveVariant = variantFromRole || variant;
  const isStudent = effectiveVariant === 'student';
  const styles = variantStyles[effectiveVariant] || variantStyles.admin;
  const shouldShowBadge = normalizeRoleToken(roleLabel) !== normalizeRoleToken(badgeLabel);
  const menuGroups = new Map();
  menuItems.forEach((item) => {
    const group = item.group || '';
    if (!menuGroups.has(group)) menuGroups.set(group, []);
    menuGroups.get(group).push(item);
  });

  const handleSectionChange = (sectionId) => {
    onSectionChange(sectionId);
    closeMobileMenu({ restoreFocus: isMobileOpen });
  };

  const renderSidebarContent = (collapsed = false) => (
    <>
      <div
        className={cn(
          'mb-2 flex flex-col items-center gap-3 border-b border-rv-gold/20 px-4 pb-4 text-center',
          isStudent ? 'desktop:mb-8 desktop:px-6 desktop:pb-6' : 'desktop:mb-4 desktop:gap-2',
          collapsed && 'desktop:justify-center'
        )}
      >
        <div className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-rv-gold/40 text-xl text-white',
          isStudent
            ? 'bg-gradient-to-br from-rv-gold/20 to-amber-500/30 shadow-[0_4px_15px_rgba(255,215,0,0.25)] desktop:h-20 desktop:w-20 desktop:text-3xl'
            : 'bg-rv-gold/15 desktop:h-14 desktop:w-14 desktop:text-2xl'
        )}>
          {avatarIcon}
        </div>
        {!collapsed && (
          <div className="w-full min-w-0">
            <h3 className={cn('m-0 break-words text-base font-semibold text-white', isStudent && 'desktop:text-[1.3rem]')}>
              {title}
            </h3>
            <p className={cn('m-0 mt-0.5 text-xs uppercase tracking-[1px] desktop:mt-2 desktop:text-sm', styles.roleLabel)}>
              {roleLabel}
            </p>
          </div>
        )}
        {!collapsed && shouldShowBadge && (
          <span className={cn('inline-flex rounded-full bg-gradient-to-br px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white', styles.badge)}>
            {badgeLabel}
          </span>
        )}
      </div>

      <div
        className={cn(
          'min-w-0 space-y-3 px-1 desktop:px-4',
          collapsed && 'desktop:items-center desktop:px-3'
        )}
      >
        {Array.from(menuGroups, ([group, items]) => (
          <div key={group} role={group ? 'group' : undefined} aria-label={group || undefined} className={cn('flex flex-col', isStudent ? 'gap-2' : 'gap-1', collapsed && 'items-center')}>
            {group && !collapsed && (
              <p className="mx-3 mb-0.5 border-t border-white/10 pt-2 text-xs font-semibold text-slate-300">{group}</p>
            )}
            {items.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  data-guide-id={item.guideId || `${effectiveVariant}-menu-${item.id}`}
                  className={cn(
                    'group inline-flex w-full min-h-[44px] items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-white/80 transition-all duration-200',
                    'hover:border-rv-gold/35 hover:bg-rv-gold/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold/80',
                    isStudent ? 'desktop:gap-3 desktop:px-4 desktop:py-3' : 'gap-1 px-2 py-1',
                    collapsed && 'desktop:w-[60px] desktop:justify-center desktop:px-0',
                    isActive && styles.active
                  )}
                  onClick={() => handleSectionChange(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  title={collapsed ? item.label : undefined}
                  type="button"
                >
                  <span aria-hidden="true" className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base', isStudent && 'desktop:h-12 desktop:w-12 desktop:text-[1.3rem]')}>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold desktop:text-base">{item.label}</span>
                      {showDescriptions && item.description && (
                        <span className={cn('hidden text-xs text-white/60 desktop:block', isActive && styles.activeDescription)}>
                          {item.description}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );

  return (
    <>
      <button
        ref={mobileMenuButtonRef}
        type="button"
        onClick={() => setIsMobileOpen(true)}
        className="rv-performance-sidebar fixed bottom-[max(env(safe-area-inset-bottom),1rem)] left-4 z-[1001] flex h-12 items-center justify-center gap-2 rounded-full border border-rv-gold/40 bg-rv-dark/95 px-4 text-sm font-semibold text-rv-gold shadow-[0_10px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold/80 desktop:hidden"
        aria-label="Abrir secciones del panel"
        aria-expanded={isMobileOpen}
      >
        <FaBars aria-hidden="true" />
        Secciones
      </button>

      <div
        ref={mobileOverlayRef}
        className={cn(
          'rv-performance-sidebar fixed bottom-0 left-0 right-0 top-[calc(var(--rv-navbar-height)+env(safe-area-inset-top))] z-[1002] bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 desktop:hidden',
          isMobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => closeMobileMenu()}
        aria-hidden={!isMobileOpen ? true : undefined}
        inert={!isMobileOpen ? true : undefined}
      >
        <WrapperTag
          className={cn(
            'rv-performance-sidebar absolute bottom-0 left-0 top-0 h-full w-[86vw] max-w-[300px] overflow-y-auto border-r-2 border-rv-gold/20 bg-rv-dark/95 px-2 py-4 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-[14px] transition-transform duration-300',
            isMobileOpen ? 'translate-x-0' : '-translate-x-full',
            className
          )}
          onClick={(event) => event.stopPropagation()}
          aria-label="Navegacion del panel"
        >
          <div className="mb-3 flex items-center justify-end px-1">
            <button
              type="button"
              onClick={() => closeMobileMenu()}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-rv-gold/30 bg-rv-gold/10 text-rv-gold transition-all duration-200 hover:bg-rv-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold/80"
              aria-label="Cerrar menu lateral"
            >
              <FaTimes />
            </button>
          </div>
          {renderSidebarContent(false)}
        </WrapperTag>
      </div>

      <div
        className={cn(
          'hidden desktop:block',
          isCollapsed
            ? 'desktop:w-[92px] desktop:min-w-[92px] desktop:max-w-[92px]'
            : 'desktop:w-[var(--rv-sidebar-width-desktop)] desktop:min-w-[240px] desktop:max-w-[280px]'
        )}
        aria-hidden="true"
      />

      <WrapperTag
        className={cn(
          'hidden desktop:fixed desktop:left-0 desktop:top-[70px] desktop:z-40 desktop:flex desktop:flex-col desktop:border-r-2 desktop:border-rv-gold/20 desktop:bg-black/25 desktop:py-8 desktop:h-[calc(100vh-70px)] desktop:overflow-y-auto rv-sidebar-scrollbar',
          isCollapsed
            ? 'desktop:w-[92px] desktop:min-w-[92px] desktop:max-w-[92px]'
            : 'desktop:w-[var(--rv-sidebar-width-desktop)] desktop:min-w-[240px] desktop:max-w-[280px]',
          className
        )}
        aria-label="Navegacion del panel"
      >
        <div className={cn('mb-2 flex px-3', isCollapsed ? 'justify-center' : 'justify-end')}>
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="hidden h-12 w-12 items-center justify-center rounded-lg border border-rv-gold/30 bg-rv-gold/10 text-rv-gold transition-all duration-200 hover:bg-rv-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold/80 desktop:flex"
            aria-label={isCollapsed ? 'Expandir menu lateral' : 'Colapsar menu lateral'}
          >
            {isCollapsed ? <FaChevronRight /> : <FaChevronLeft />}
          </button>
        </div>
        {renderSidebarContent(isCollapsed)}
      </WrapperTag>
    </>
  );
};

RoleSidebar.propTypes = {
  variant: PropTypes.oneOf(['admin', 'trainer', 'student']),
  title: PropTypes.string.isRequired,
  roleLabel: PropTypes.string.isRequired,
  badgeLabel: PropTypes.string.isRequired,
  avatarIcon: PropTypes.node.isRequired,
  menuItems: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      icon: PropTypes.node.isRequired,
      label: PropTypes.string.isRequired,
      group: PropTypes.string,
      description: PropTypes.string
    })
  ).isRequired,
  activeSection: PropTypes.string.isRequired,
  onSectionChange: PropTypes.func.isRequired,
  showDescriptions: PropTypes.bool,
  className: PropTypes.string,
  as: PropTypes.oneOf(['nav', 'aside'])
};

export default RoleSidebar;
