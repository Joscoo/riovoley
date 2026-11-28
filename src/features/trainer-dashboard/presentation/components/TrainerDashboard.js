import React, { lazy, Suspense, useState } from 'react';
import PropTypes from 'prop-types';
import {
  FaArrowRight,
  FaBullhorn,
  FaCalendarCheck,
  FaChartBar,
  FaCreditCard,
  FaDumbbell,
  FaTrophy,
  FaUsers,
  FaVolleyballBall,
} from 'react-icons/fa';
import { trainerDashboardService } from '../../trainerDashboardService';
import { Button, Card, LoadingSpinner, SectionHeader } from '../../../../shared/ui';
import DashboardViews from '../../../../shared/ui/layout/DashboardViews';
import CategoryBreakdown from '../../../../shared/ui/layout/CategoryBreakdown';
import { DashboardStatus, useDashboardData } from '../../../../shared/ui/layout/DashboardData';

const CategoryLeaderboardsPanel = lazy(() => import('../../../gamification/presentation/components/CategoryLeaderboardsPanel'));

const views = [
  { id: 'summary', label: 'Resumen', Icon: FaChartBar },
  { id: 'categories', label: 'Categorías', Icon: FaVolleyballBall },
  { id: 'ranking', label: 'Clasificación', Icon: FaTrophy },
];

const TrainerDashboard = ({ onNavigateToSection }) => {
  const [view, setView] = useState('summary');
  const { data, loading, failed, reload } = useDashboardData(trainerDashboardService.loadDashboard);
  const stats = data?.stats;
  const metrics = stats ? [
    { id: 'asistencias', label: 'Asistencias de hoy', value: stats.asistenciasHoy, action: 'Abrir asistencias', Icon: FaCalendarCheck },
    { id: 'tests-fisicos', label: 'Evaluaciones en 30 días', value: stats.testsPendientes, action: 'Abrir tests físicos', Icon: FaDumbbell },
    { id: 'usuarios', label: 'Atletas registrados', value: stats.totalAtletas, action: 'Ver atletas', Icon: FaUsers },
    { id: 'pagos', label: 'Pagos registrados este mes', value: stats.pagosDelMes, action: 'Abrir pagos', Icon: FaCreditCard },
  ] : [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4">
      <SectionHeader guideId="trainer-dashboard-header" title="Resumen de entrenamiento" icon={<FaChartBar />} />
      <DashboardViews items={views} value={view} onChange={setView} />
      <DashboardStatus hasData={Boolean(data)} loading={loading} failed={failed} onRetry={reload} />

      {stats && view === 'summary' && (
        <>
          <div data-guide-id="trainer-dashboard-quick-actions" className="grid grid-cols-2 gap-2 desktop:grid-cols-4">
            {metrics.map(({ id, label, value, action, Icon }) => (
              <button
                key={id}
                type="button"
                className="group flex min-w-0 flex-col items-start rounded-2xl border border-white/15 bg-slate-900/60 p-3 text-left transition-colors hover:border-rv-gold/60 hover:bg-rv-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold tablet:p-4"
                onClick={() => onNavigateToSection(id)}
              >
                <Icon aria-hidden="true" className="text-lg text-rv-gold" />
                <span className="mt-2 text-2xl font-black tabular-nums text-white">{value}</span>
                <span className="mb-3 text-sm font-semibold text-slate-200">{label}</span>
                <span className="mt-auto inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-rv-gold">
                  {action}
                  <FaArrowRight aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>

          <Card>
            <h3 className="mb-3 text-lg font-bold text-white">Comunicados del club</h3>
            <Button variant="secondary" onClick={() => onNavigateToSection('anuncios')}>
              <FaBullhorn aria-hidden="true" className="mr-2" />
              Abrir anuncios
            </Button>
          </Card>
        </>
      )}

      {data && view === 'categories' && <CategoryBreakdown items={data.categoriesStats.items} />}

      {data && view === 'ranking' && (
        <Suspense fallback={<Card><LoadingSpinner message="Cargando clasificación…" /></Card>}>
          <CategoryLeaderboardsPanel
            categories={data.categoriesStats.items}
            title="Clasificación por categoría"
            subtitle="Consulta las mejores marcas, asistencias y mensualidades."
          />
        </Suspense>
      )}
    </div>
  );
};

TrainerDashboard.propTypes = {
  onNavigateToSection: PropTypes.func.isRequired,
};

export default TrainerDashboard;
