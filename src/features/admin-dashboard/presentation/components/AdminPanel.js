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
  FaClock,
  FaCog,
  FaDollarSign,
  FaDumbbell,
  FaTrophy,
} from 'react-icons/fa';
import { useUserProfile } from '../../../auth-profile';
import {
  RolePanelLayout,
  iconRegistry,
  semanticCatalog,
  LoadingSpinner,
  EmptyState,
  Button,
  PanelUserGuide,
  PANEL_GUIDE_STEPS,
  shouldAutoOpenPanelGuide,
  markPanelGuideDismissed,
  markPanelGuideCompleted
} from '../../../../shared/ui';

const Dashboard = lazy(() => import('./Dashboard'));
const ReportsCenter = lazy(() => import('./ReportsCenter'));
const FinancialReview = lazy(() => import('./FinancialReview'));
const UserManagementPanel = lazy(() => import('../../../user-management/presentation/components/UserManagementPanel'));
const PagosManager = lazy(() => import('../../../payments/presentation/components/PagosManager'));
const AsistenciasManager = lazy(() => import('../../../attendance/presentation/components/AsistenciasManager'));
const HorariosManager = lazy(() => import('../../../schedules/presentation/components/HorariosManager'));
const TestsFisicosManager = lazy(() => import('../../../physical-tests/presentation/components/TestsFisicosManager'));
const AnunciosManager = lazy(() => import('../../../announcements/presentation/components/AnunciosManager'));
const GamificationAdminPanel = lazy(() => import('../../../gamification/presentation/components/GamificationAdminPanel'));
const ProfileSettings = lazy(() => import('../../../account-admin/presentation/components/ProfileSettings'));

const SectionFallback = () => (
  <div className="flex min-h-[45dvh] items-center justify-center">
    <LoadingSpinner message="Cargando seccion..." />
  </div>
);

const SECTION_ALIASES = new Map([['atletas', 'usuarios'], ['finanzas', 'revision-financiera']]);

const AdminPanel = ({ user }) => {
  const { profile, isAdmin, loading } = useUserProfile(user);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideChecked, setGuideChecked] = useState(false);
  const UsersIcon = iconRegistry.users;
  const AdminIcon = iconRegistry.administrator;

  const menuItems = useMemo(() => [
    { id: 'dashboard', icon: <FaChartBar />, label: 'Resumen' },
    { id: 'usuarios', icon: <UsersIcon />, label: 'Gestión de usuarios', group: 'Personas y entrenamiento' },
    { id: 'asistencias', icon: <FaCalendar />, label: 'Asistencias', group: 'Personas y entrenamiento' },
    { id: 'tests-fisicos', icon: <FaDumbbell />, label: 'Tests físicos', group: 'Personas y entrenamiento' },
    { id: 'horarios', icon: <FaClock />, label: 'Horarios', group: 'Personas y entrenamiento' },
    { id: 'pagos', icon: <FaDollarSign />, label: 'Pagos', group: 'Finanzas' },
    { id: 'revision-financiera', icon: <FaChartBar />, label: 'Revisión financiera', group: 'Finanzas' },
    { id: 'reportes', icon: <FaChartBar />, label: 'Reportes', group: 'Finanzas' },
    { id: 'anuncios', icon: <FaBullhorn />, label: 'Anuncios', group: 'Club y cuenta' },
    { id: 'gamificacion', icon: <FaTrophy />, label: 'Recompensas', group: 'Club y cuenta' },
    { id: 'configuracion', icon: <FaCog />, label: 'Mi cuenta', group: 'Club y cuenta' },
  ], []);
  const { activeItem, selectSection, hasDirectLink } = useStaffPanelSection(menuItems, SECTION_ALIASES);
  const ActiveSectionTitle = activeItem.id === 'usuarios' ? 'p' : 'h1';

  useEffect(() => {
    if (loading || !isAdmin() || guideChecked) {
      return;
    }

    setGuideChecked(true);
    if (!hasDirectLink && shouldAutoOpenPanelGuide('admin')) {
      setGuideOpen(true);
    }
  }, [guideChecked, hasDirectLink, isAdmin, loading]);

  if (loading) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <LoadingSpinner message="Cargando panel de administración..." />
      </div>
    );
  }

  if (!isAdmin()) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center px-4">
        <EmptyState
          icon={<FaBan className="text-red-500" />}
          title="Acceso Denegado"
          description={`Solo los administradores pueden acceder a este panel. Tu rol actual es: ${profile?.role || 'Sin rol'}.`}
        />
      </div>
    );
  }

  const handleGuideSkip = () => {
    markPanelGuideDismissed('admin');
    setGuideOpen(false);
  };

  const handleGuideComplete = () => {
    markPanelGuideCompleted('admin');
    setGuideOpen(false);
  };

  const renderActiveSection = () => {
    switch (activeItem.id) {
      case 'dashboard':
        return <Dashboard onNavigateToSection={selectSection} />;
      case 'usuarios':
        return <UserManagementPanel user={user} userRole="administrador" />;
      case 'reportes':
        return <ReportsCenter />;
      case 'revision-financiera':
        return <FinancialReview />;
      case 'pagos':
        return <PagosManager user={user} />;
      case 'asistencias':
        return <AsistenciasManager user={user} />;
      case 'horarios':
        return <HorariosManager user={user} />;
      case 'tests-fisicos':
        return <TestsFisicosManager user={user} />;
      case 'anuncios':
        return <AnunciosManager user={user} />;
      case 'gamificacion':
        return <GamificationAdminPanel />;
      case 'configuracion':
        return <ProfileSettings user={user} />;
      default:
        return <Dashboard onNavigateToSection={selectSection} />;
    }
  };

  return (
    <RolePanelLayout
      variant="admin"
      title={profile?.full_name || user?.email || 'Administrador'}
      roleLabel="Administrador"
      badgeLabel="ADMINISTRADOR"
      avatarIcon={<AdminIcon />}
      menuItems={menuItems}
      activeSection={activeItem.id}
      onSectionChange={selectSection}
      showDescriptions={false}
      contentClassName="pb-[max(env(safe-area-inset-bottom),5rem)] desktop:pb-6"
      topBar={(
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-rv-gold">{semanticCatalog.PANEL_LABELS.admin}</p>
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
        role="admin"
        panelLabel={semanticCatalog.PANEL_LABELS.admin}
        steps={PANEL_GUIDE_STEPS.admin}
        onClose={handleGuideSkip}
        onComplete={handleGuideComplete}
        onSectionChange={selectSection}
      />
    </RolePanelLayout>
  );
};

AdminPanel.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string,
    email: PropTypes.string,
  }),
};

export default AdminPanel;
