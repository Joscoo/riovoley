import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useStaffPanelSection } from '../../../../shared/ui/layout/useStaffPanelSection';
import {
  FaBan,
  FaBookOpen,
  FaBullhorn,
  FaCalendar,
  FaChartBar,
  FaCog,
  FaDollarSign,
  FaDumbbell,
} from 'react-icons/fa';
import { useUserProfile } from '../../../auth-profile';
import {
  RolePanelLayout,
  iconRegistry,
  semanticCatalog,
  Button,
  LoadingSpinner,
  PanelUserGuide,
  PANEL_GUIDE_STEPS,
  shouldAutoOpenPanelGuide,
  markPanelGuideDismissed,
  markPanelGuideCompleted
} from '../../../../shared/ui';

const TrainerDashboard = lazy(() => import('./TrainerDashboard'));
const UserManagementPanel = lazy(() => import('../../../user-management/presentation/components/UserManagementPanel'));
const AsistenciasManager = lazy(() => import('../../../attendance/presentation/components/AsistenciasManager'));
const TestsFisicosManager = lazy(() => import('../../../physical-tests/presentation/components/TestsFisicosManager'));
const PagosManager = lazy(() => import('../../../payments/presentation/components/PagosManager'));
const AnunciosManager = lazy(() => import('../../../announcements/presentation/components/AnunciosManager'));
const ProfileSettings = lazy(() => import('../../../account-admin/presentation/components/ProfileSettings'));

const SectionFallback = () => (
  <div className="flex min-h-[45dvh] items-center justify-center">
    <LoadingSpinner message="Cargando seccion..." />
  </div>
);

const SECTION_ALIASES = new Map([['atletas', 'usuarios']]);

const TrainerPanel = ({ user }) => {
  const { profile, loading } = useUserProfile(user);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideChecked, setGuideChecked] = useState(false);
  const UsersIcon = iconRegistry.users;
  const TrainerIcon = iconRegistry.trainer;

  const menuItems = useMemo(() => [
    { id: 'dashboard', icon: <FaChartBar />, label: 'Resumen' },
    { id: 'usuarios', icon: <UsersIcon />, label: 'Atletas', group: 'Entrenamiento' },
    { id: 'asistencias', icon: <FaCalendar />, label: 'Asistencias', group: 'Entrenamiento' },
    { id: 'tests-fisicos', icon: <FaDumbbell />, label: 'Tests físicos', group: 'Entrenamiento' },
    { id: 'pagos', icon: <FaDollarSign />, label: 'Pagos', group: 'Club y cuenta' },
    { id: 'anuncios', icon: <FaBullhorn />, label: 'Anuncios', group: 'Club y cuenta' },
    { id: 'configuracion', icon: <FaCog />, label: 'Mi cuenta', group: 'Club y cuenta' },
  ], []);
  const { activeItem, selectSection, hasDirectLink } = useStaffPanelSection(menuItems, SECTION_ALIASES);
  const ActiveSectionTitle = activeItem.id === 'usuarios' ? 'p' : 'h1';

  useEffect(() => {
    const isTrainerRole = profile?.role === 'entrenador';
    if (loading || !isTrainerRole || guideChecked) {
      return;
    }

    setGuideChecked(true);
    if (!hasDirectLink && shouldAutoOpenPanelGuide('trainer')) {
      setGuideOpen(true);
    }
  }, [guideChecked, hasDirectLink, loading, profile?.role]);

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/25 border-t-orange-500" />
        <p className="text-sm font-semibold mobile:text-base">Cargando panel del entrenador...</p>
      </div>
    );
  }

  const isTrainer = profile?.role === 'entrenador';
  if (!isTrainer) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-red-300/35 bg-white p-8 text-center shadow-xl">
        <h2 className="inline-flex items-center gap-2 text-2xl font-black text-red-700"><FaBan /> Acceso denegado</h2>
        <p className="mt-3 text-slate-700">Solo los entrenadores pueden acceder a este panel.</p>
        <p className="mt-1 text-slate-700">
          Tu rol actual: <strong>{profile?.role || 'Sin rol'}</strong>
        </p>
      </div>
    );
  }

  const handleGuideSkip = () => {
    markPanelGuideDismissed('trainer');
    setGuideOpen(false);
  };

  const handleGuideComplete = () => {
    markPanelGuideCompleted('trainer');
    setGuideOpen(false);
  };

  const renderActiveSection = () => {
    switch (activeItem.id) {
      case 'dashboard':
        return <TrainerDashboard onNavigateToSection={selectSection} />;
      case 'usuarios':
        return <UserManagementPanel user={user} userRole="entrenador" />;
      case 'asistencias':
        return <AsistenciasManager user={user} />;
      case 'tests-fisicos':
        return <TestsFisicosManager user={user} />;
      case 'pagos':
        return <PagosManager user={user} />;
      case 'anuncios':
        return <AnunciosManager user={user} />;
      case 'configuracion':
        return <ProfileSettings user={user} />;
      default:
        return <TrainerDashboard onNavigateToSection={selectSection} />;
    }
  };

  return (
    <RolePanelLayout
      variant="trainer"
      title={profile?.full_name || user?.email?.split('@')[0] || 'Entrenador'}
      roleLabel="Entrenador"
      badgeLabel="ENTRENADOR"
      avatarIcon={<TrainerIcon />}
      menuItems={menuItems}
      activeSection={activeItem.id}
      onSectionChange={selectSection}
      showDescriptions={false}
      contentClassName="pb-[max(env(safe-area-inset-bottom),5rem)] desktop:pb-6"
      topBar={(
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-rv-gold">{semanticCatalog.PANEL_LABELS.trainer}</p>
            <ActiveSectionTitle className="mt-0.5 break-words text-lg font-black leading-tight text-white">{activeItem.label}</ActiveSectionTitle>
          </div>
          {activeItem.id !== 'configuracion' && (
            <Link to="?section=configuracion" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-white/20 px-2.5 text-xs font-semibold text-white hover:border-rv-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold mobile:text-sm">
              <FaCog aria-hidden="true" /> Mi cuenta
            </Link>
          )}
        </div>
      )}
    >
      <Suspense fallback={<SectionFallback />}>
        {renderActiveSection()}
      </Suspense>
      <Button
        variant="secondary"
        size="icon"
        onClick={() => setGuideOpen(true)}
        className="fixed bottom-[max(env(safe-area-inset-bottom),1rem)] right-4 z-[90] h-11 w-11 rounded-full border-rv-gold/40 bg-black/80 p-0 text-rv-gold shadow-[0_10px_24px_rgba(0,0,0,0.35)] backdrop-blur-md desktop:bottom-6 desktop:right-6"
        aria-label="Abrir guia del panel"
        title="Abrir guia del panel"
      >
        <FaBookOpen />
      </Button>
      <PanelUserGuide
        open={guideOpen}
        role="trainer"
        panelLabel={semanticCatalog.PANEL_LABELS.trainer}
        steps={PANEL_GUIDE_STEPS.trainer}
        onClose={handleGuideSkip}
        onComplete={handleGuideComplete}
        onSectionChange={selectSection}
      />
    </RolePanelLayout>
  );
};

TrainerPanel.propTypes = {
  user: PropTypes.object.isRequired,
};

export default TrainerPanel;
