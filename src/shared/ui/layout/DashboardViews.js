import React from 'react';
import PropTypes from 'prop-types';
import { cn } from '../../../lib/cn';

const DashboardViews = ({ items, value, onChange }) => (
  <div role="group" aria-label="Vistas del resumen" className="flex flex-wrap gap-1.5 rounded-xl border border-white/15 bg-black/25 p-1.5">
    {items.map(({ id, label, Icon }) => (
      <button
        key={id}
        type="button"
        aria-pressed={value === id}
        onClick={() => onChange(id)}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold',
          value === id ? 'bg-rv-gold text-rv-dark' : 'text-white hover:bg-white/10'
        )}
      >
        <Icon aria-hidden="true" className="shrink-0" />
        {label}
      </button>
    ))}
  </div>
);

DashboardViews.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    Icon: PropTypes.elementType.isRequired,
  })).isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default DashboardViews;
