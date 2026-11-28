import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  FaCalendarCheck,
  FaChartBar,
  FaChartLine,
  FaClipboardList,
  FaCreditCard,
  FaDollarSign,
  FaUsers,
  FaVolleyballBall,
} from 'react-icons/fa';
import { adminDashboardService } from '../../adminDashboardService';
import { Button, Card, EmptyState, SectionHeader } from '../../../../shared/ui';
import DashboardViews from '../../../../shared/ui/layout/DashboardViews';
import CategoryBreakdown from '../../../../shared/ui/layout/CategoryBreakdown';
import { DashboardStatus, useDashboardData } from '../../../../shared/ui/layout/DashboardData';

const views = [
  { id: 'summary', label: 'Resumen', Icon: FaChartBar },
  { id: 'activity', label: 'Actividad', Icon: FaClipboardList },
  { id: 'categories', label: 'Categorías', Icon: FaVolleyballBall },
];

const actions = [
  { id: 'usuarios', label: 'Gestionar usuarios', Icon: FaUsers },
  { id: 'pagos', label: 'Abrir pagos', Icon: FaCreditCard },
  { id: 'asistencias', label: 'Abrir asistencias', Icon: FaCalendarCheck },
  { id: 'reportes', label: 'Ver reportes', Icon: FaClipboardList },
];

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const Dashboard = ({ onNavigateToSection }) => {
  const [view, setView] = useState('summary');
  const { data, loading, failed, reload } = useDashboardData(adminDashboardService.loadDashboard);
  const stats = data?.stats;
  const metrics = stats ? [
    { label: 'Atletas registrados', value: stats.totalAtletas, Icon: FaUsers },
    { label: 'Mensualidades activas', value: stats.atletasActivos, Icon: FaCreditCard },
    { label: 'Ingresos del mes', value: currency.format(stats.ingresosDelMes), Icon: FaDollarSign },
    { label: 'Asistencias de hoy', value: stats.asistenciasHoy, Icon: FaCalendarCheck },
  ] : [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4">
      <SectionHeader guideId="admin-dashboard-header" title="Resumen del club" icon={<FaChartBar />} />
      <DashboardViews items={views} value={view} onChange={setView} />
      <DashboardStatus hasData={Boolean(data)} loading={loading} failed={failed} onRetry={reload} />

      {stats && view === 'summary' && (
        <>
          <Card className={stats.pagosVencidos > 0 ? 'border-amber-300/45' : undefined}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <FaChartLine aria-hidden="true" className="text-rv-gold" />
                Vencimientos de mensualidad
              </h3>
              <Button variant="secondary" size="sm" onClick={() => onNavigateToSection('revision-financiera')}>
                Revisar mensualidades
              </Button>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                <dt className="text-sm text-slate-200">Vencidas</dt>
                <dd className={`mt-1 text-2xl font-black tabular-nums ${stats.pagosVencidos > 0 ? 'text-amber-200' : 'text-white'}`}>{stats.pagosVencidos}</dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/25 p-3">
                <dt className="text-sm text-slate-200">Vencen en 5 días o menos</dt>
                <dd className="mt-1 text-2xl font-black tabular-nums text-white">{stats.renovacionesPendientes}</dd>
              </div>
            </dl>
          </Card>

          <dl className="grid grid-cols-2 gap-2 desktop:grid-cols-4">
            {metrics.map(({ label, value, Icon }) => (
              <Card key={label} className="min-w-0" padding="sm">
                <Icon aria-hidden="true" className="mb-2 text-rv-gold" />
                <dt className="text-sm font-semibold text-slate-200">{label}</dt>
                <dd className="mt-1 break-words text-xl font-black tabular-nums text-white tablet:text-2xl">{value}</dd>
              </Card>
            ))}
          </dl>

          <Card data-guide-id="admin-dashboard-quick-actions">
            <h3 className="mb-3 text-lg font-bold text-white">Accesos rápidos</h3>
            <div className="grid gap-2 mobile:grid-cols-2 desktop:grid-cols-4">
              {actions.map(({ id, label, Icon }) => (
                <Button key={id} variant="secondary" className="justify-start text-left" onClick={() => onNavigateToSection(id)}>
                  <Icon aria-hidden="true" className="mr-2 shrink-0" />
                  {label}
                </Button>
              ))}
            </div>
          </Card>
        </>
      )}

      {data && view === 'activity' && (
        <Card>
          <h3 className="mb-3 text-lg font-bold text-white">Actividad reciente</h3>
          {data.recentActivity.length > 0 ? (
            <ul className="m-0 list-none space-y-2 p-0">
              {data.recentActivity.map(({ id, icono, descripcion, fecha }) => (
                <li key={id} className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
                  <span aria-hidden="true" className="shrink-0 text-rv-gold">{icono}</span>
                  <div className="min-w-0">
                    <p className="break-words text-sm text-white">{descripcion}</p>
                    <p className="mt-1 text-xs text-slate-300">{fecha}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<FaClipboardList />} title="Aún no hay actividad reciente" />
          )}
        </Card>
      )}

      {data && view === 'categories' && <CategoryBreakdown items={data.categoriesStats.items} />}
    </div>
  );
};

Dashboard.propTypes = {
  onNavigateToSection: PropTypes.func.isRequired,
};

export default Dashboard;
