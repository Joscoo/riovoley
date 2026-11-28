import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '../Button';
import Card from '../Card';
import LoadingSpinner from '../LoadingSpinner';

export const useDashboardData = (loadDashboard) => {
  const requestVersion = useRef(0);
  const [state, setState] = useState({ data: null, loading: true, failed: false });

  const reload = useCallback(async () => {
    const version = ++requestVersion.current;
    setState((previous) => ({ ...previous, loading: true, failed: false }));

    try {
      const data = await loadDashboard();
      if (version === requestVersion.current) setState({ data, loading: false, failed: false });
    } catch (error) {
      if (version !== requestVersion.current) return;
      console.error('Error cargando el resumen del panel:', error);
      setState((previous) => ({ ...previous, loading: false, failed: true }));
    }
  }, [loadDashboard]);

  useEffect(() => {
    void reload();
    window.addEventListener('riovoley:dashboard-refresh', reload);
    return () => {
      requestVersion.current += 1;
      window.removeEventListener('riovoley:dashboard-refresh', reload);
    };
  }, [reload]);

  return { ...state, reload };
};

export const DashboardStatus = ({ hasData, loading, failed, onRetry }) => {
  if (loading && !hasData) {
    return <Card><LoadingSpinner message="Cargando datos del resumen…" /></Card>;
  }
  if (!failed) return null;

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-300/40">
      <p role="status" className="text-sm text-amber-100">
        {hasData ? 'No pudimos actualizar los datos. Estás viendo la última carga.' : 'No pudimos cargar los datos del resumen.'}
      </p>
      <Button variant="secondary" size="sm" onClick={onRetry}>Volver a intentar</Button>
    </Card>
  );
};

DashboardStatus.propTypes = {
  hasData: PropTypes.bool.isRequired,
  loading: PropTypes.bool.isRequired,
  failed: PropTypes.bool.isRequired,
  onRetry: PropTypes.func.isRequired,
};
