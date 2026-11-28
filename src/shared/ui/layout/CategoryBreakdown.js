import React from 'react';
import PropTypes from 'prop-types';
import { FaVolleyballBall } from 'react-icons/fa';
import Card from '../Card';
import EmptyState from '../EmptyState';

const CategoryBreakdown = ({ items }) => {
  const ordered = [...items].sort((left, right) => right.total - left.total || left.label.localeCompare(right.label, 'es'));
  const largest = ordered[0]?.total || 1;

  return (
    <Card>
      <h3 className="text-lg font-bold text-white">Atletas por categoría</h3>
      {ordered.length > 0 ? (
        <ul className="mt-4 list-none space-y-2 p-0">
          {ordered.map(({ code, label, total }) => (
            <li key={code} className="rounded-xl border border-white/10 bg-black/20 p-3">
              <div className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words text-sm font-semibold text-white">{label}</span>
                <span className="shrink-0 text-sm font-bold tabular-nums text-rv-gold">{total} {total === 1 ? 'atleta' : 'atletas'}</span>
              </div>
              <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-rv-gold" style={{ width: `${(total / largest) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={<FaVolleyballBall />} title="Todavía no hay categorías" />
      )}
    </Card>
  );
};

CategoryBreakdown.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    code: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
  })).isRequired,
};

export default CategoryBreakdown;
