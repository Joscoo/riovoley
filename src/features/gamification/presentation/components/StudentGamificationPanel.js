import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  FaBolt,
  FaCoins,
  FaCalendarCheck,
  FaChartLine,
  FaChevronRight,
  FaFire,
  FaFlagCheckered,
  FaLayerGroup,
  FaMedal,
  FaRunning,
  FaShieldAlt,
  FaStar,
  FaSyncAlt,
  FaTrophy,
} from 'react-icons/fa';
import { gamificationService } from '../../gamificationService';
import { buildAvatarUrl } from '../../domain/buildAvatarUrl';
import { Button, Card, EmptyState, SectionHeader, StatusBadge } from '../../../../shared/ui';
import { formatStatusLabel } from '../../../../shared/lib/trainingCategoryFormatting';
import IdentityPortrait from './IdentityPortrait';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = value.includes('T') ? new Date(value) : new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'Fecha no disponible';
  return parsed.toLocaleDateString('es-EC', {
    timeZone: 'America/Guayaquil',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatPointsText = (value) => (typeof value === 'string' ? value.replace(/\bXP\b/g, 'puntos') : value);

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const buildRingStyle = (percent) => ({
  background: `conic-gradient(from 210deg, rgba(245, 158, 11, 1) 0deg, rgba(251, 191, 36, 1) ${percent * 3.6}deg, rgba(148, 163, 184, 0.14) ${percent * 3.6}deg 360deg)`,
});

const getNextChallenge = (challenges) => {
  const pending = (challenges || []).filter((challenge) => !challenge.isCompleted);
  if (pending.length === 0) {
    return null;
  }

  return [...pending].sort((left, right) => {
    const leftPct = left.targetValue > 0 ? left.progressValue / left.targetValue : 0;
    const rightPct = right.targetValue > 0 ? right.progressValue / right.targetValue : 0;
    return rightPct - leftPct;
  })[0];
};

const getLeaderboardCardTone = (position, isCurrentStudent) => {
  if (isCurrentStudent && position === 1) {
    return 'border-rv-gold/60 bg-[linear-gradient(135deg,_rgba(245,158,11,0.18),_rgba(120,53,15,0.18)_55%,_rgba(15,23,42,0.7))] shadow-[0_20px_50px_-26px_rgba(245,158,11,0.75)]';
  }
  if (isCurrentStudent) {
    return 'border-rv-gold/55 bg-rv-gold/10 shadow-[0_16px_45px_-30px_rgba(245,158,11,0.65)]';
  }
  if (position === 1) {
    return 'border-amber-300/55 bg-[linear-gradient(135deg,_rgba(245,158,11,0.18),_rgba(120,53,15,0.16)_55%,_rgba(15,23,42,0.72))] shadow-[0_18px_48px_-28px_rgba(245,158,11,0.65)]';
  }
  if (position === 2) {
    return 'border-slate-200/45 bg-[linear-gradient(135deg,_rgba(226,232,240,0.12),_rgba(71,85,105,0.18)_55%,_rgba(15,23,42,0.72))] shadow-[0_18px_48px_-30px_rgba(148,163,184,0.45)]';
  }
  if (position === 3) {
    return 'border-orange-300/50 bg-[linear-gradient(135deg,_rgba(251,146,60,0.16),_rgba(154,52,18,0.18)_55%,_rgba(15,23,42,0.72))] shadow-[0_18px_48px_-30px_rgba(251,146,60,0.42)]';
  }
  return 'border-white/10 bg-black/20';
};

const getPlacementLabel = (position) => {
  if (position === 1) return 'Lider';
  if (position === 2) return 'Perseguidor';
  if (position === 3) return 'Podio';
  return `Puesto #${position}`;
};

const buildCompetitiveChaseText = ({ entry, leader, rival, currentStudentEntry, unit }) => {
  if (!entry) return '';
  if (entry.rankPosition === 1) {
    const secondPlace = rival && rival.studentId !== entry.studentId ? rival : null;
    if (secondPlace) {
      const margin = Math.max(Number(entry.score || 0) - Number(secondPlace.score || 0), 0);
      return `${entry.publicAlias} lidera esta tabla y defiende ${margin} ${unit} sobre ${secondPlace.publicAlias}.`;
    }
    return `${entry.publicAlias} lidera esta tabla con ${entry.score} ${unit}.`;
  }

  if (entry.isCurrentStudent && rival && rival.studentId !== entry.studentId) {
    const gap = Math.max(Number(rival.score || 0) - Number(entry.score || 0), 0);
    return `Te faltan ${gap} ${unit} para superar a ${rival.publicAlias} y tomar el puesto #${rival.rankPosition}.`;
  }

  if (leader) {
    const gapToLeader = Math.max(Number(leader.score || 0) - Number(entry.score || 0), 0);
    return `${entry.publicAlias} esta a ${gapToLeader} ${unit} del lider actual.`;
  }

  return `${entry.publicAlias} compite con ${entry.score} ${unit}.`;
};

const COSMETIC_SLOT_LABELS = {
  frame: 'Marco',
  background: 'Fondo',
  badge: 'Insignia',
  effect: 'Efecto',
};

const RARITY_LABELS = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

const COSMETIC_CATEGORY_FILTERS = [
  { id: 'all', label: 'Todo' },
  { id: 'frame', label: 'Marcos' },
  { id: 'background', label: 'Fondos' },
  { id: 'badge', label: 'Insignias' },
  { id: 'effect', label: 'Efectos' },
];

const COSMETIC_PHOTO_FILTERS = [
  { id: 'all', label: 'En cualquier parte' },
  { id: 'direct', label: 'Sobre la foto' },
  { id: 'surround', label: 'Alrededor de la foto' },
];

const COSMETIC_SORT_OPTIONS = [
  { id: 'featured', label: 'Destacados' },
  { id: 'rarity-desc', label: 'Más exclusivos primero' },
  { id: 'rarity-asc', label: 'Más comunes primero' },
  { id: 'price-asc', label: 'Menor precio' },
  { id: 'price-desc', label: 'Mayor precio' },
];

const PROGRESS_VIEWS = [
  { id: 'summary', label: 'Resumen', icon: FaChartLine },
  { id: 'xp', label: 'Mis puntos', icon: FaBolt },
  { id: 'challenges', label: 'Retos', icon: FaFlagCheckered },
  { id: 'achievements', label: 'Logros', icon: FaMedal },
  { id: 'competition', label: 'Clasificación', icon: FaTrophy },
];

const COMPETITION_FILTERS = [
  { id: 'all', label: 'Todo' },
  { id: 'general', label: 'General' },
  { id: 'physical', label: 'Físico' },
  { id: 'attendance', label: 'Asistencia' },
  { id: 'payments', label: 'Pagos' },
];

const PHYSICAL_LEADERBOARD_TYPES = new Set([
  'jump_approach',
  'jump_static',
  'jump_long',
  'strength_total',
  'reach_standing',
  'wingspan',
  'abs_total',
  'pushups_total',
  'squats_total',
  'pullups_total',
]);

const ATTENDANCE_LEADERBOARD_TYPES = new Set([
  'attendance_total',
  'attendance_month',
]);

const PAYMENT_LEADERBOARD_TYPES = new Set([
  'payments_total',
]);

const getCompetitionFilterForBoard = (type) => {
  if (type === 'overall') return 'general';
  if (PHYSICAL_LEADERBOARD_TYPES.has(type)) return 'physical';
  if (ATTENDANCE_LEADERBOARD_TYPES.has(type)) return 'attendance';
  if (PAYMENT_LEADERBOARD_TYPES.has(type)) return 'payments';
  return 'all';
};

const PANEL_PAGE_SIZE = 6;

const paginateItems = (items, currentPage, pageSize = PANEL_PAGE_SIZE) => {
  const safeItems = Array.isArray(items) ? items : [];
  const totalPages = Math.max(1, Math.ceil(safeItems.length / pageSize));
  const page = clamp(currentPage || 1, 1, totalPages);
  const startIndex = (page - 1) * pageSize;
  return {
    page,
    totalPages,
    items: safeItems.slice(startIndex, startIndex + pageSize),
  };
};

const buildStorageKey = (userId, suffix) => `rv-gamification-${userId || 'guest'}-${suffix}`;

const readStoredValue = (userId, suffix, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    return window.localStorage.getItem(buildStorageKey(userId, suffix)) || fallback;
  } catch {
    return fallback;
  }
};

const writeStoredValue = (userId, suffix, value) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(buildStorageKey(userId, suffix), value);
  } catch {
    // no-op
  }
};

const getCosmeticPhotoNotice = (category, profileImageMode) => {
  if (profileImageMode !== 'photo') {
    return null;
  }

  switch (category) {
    case 'frame':
      return 'Este marco va alrededor de tu foto.';
    case 'badge':
      return 'La insignia se ve sobre tu foto.';
    case 'background':
      return 'El fondo aparece detrás de tu foto.';
    case 'effect':
      return 'El efecto se ve alrededor de tu foto.';
    default:
      return null;
  }
};

const compareStoreCosmetics = (left, right, sortOrder) => {
  switch (sortOrder) {
    case 'rarity-desc':
      if (left.rarityRank !== right.rarityRank) return right.rarityRank - left.rarityRank;
      if (left.priceCoins !== right.priceCoins) return right.priceCoins - left.priceCoins;
      return left.name.localeCompare(right.name, 'es');
    case 'rarity-asc':
      if (left.rarityRank !== right.rarityRank) return left.rarityRank - right.rarityRank;
      if (left.priceCoins !== right.priceCoins) return left.priceCoins - right.priceCoins;
      return left.name.localeCompare(right.name, 'es');
    case 'price-desc':
      if (left.priceCoins !== right.priceCoins) return right.priceCoins - left.priceCoins;
      if (left.rarityRank !== right.rarityRank) return right.rarityRank - left.rarityRank;
      return left.name.localeCompare(right.name, 'es');
    case 'price-asc':
      if (left.priceCoins !== right.priceCoins) return left.priceCoins - right.priceCoins;
      if (left.rarityRank !== right.rarityRank) return right.rarityRank - left.rarityRank;
      return left.name.localeCompare(right.name, 'es');
    default:
      if (left.isOwned !== right.isOwned) return left.isOwned ? -1 : 1;
      if (left.isEquipped !== right.isEquipped) return left.isEquipped ? -1 : 1;
      if (left.isLocked !== right.isLocked) return left.isLocked ? 1 : -1;
      if (left.sortOrder !== right.sortOrder) return left.sortOrder - right.sortOrder;
      if (left.rarityRank !== right.rarityRank) return right.rarityRank - left.rarityRank;
      if (left.priceCoins !== right.priceCoins) return left.priceCoins - right.priceCoins;
      return left.name.localeCompare(right.name, 'es');
  }
};

const recalculateStoreAffordability = (items, nextBalance) =>
  (items || []).map((entry) => ({
    ...entry,
    canAfford: Number(nextBalance || 0) >= Number(entry.priceCoins || 0),
    canPurchase: !entry.isOwned && ['frame', 'background', 'badge', 'effect'].includes(entry.category) && entry.isUnlocked && Number(nextBalance || 0) >= Number(entry.priceCoins || 0),
  }));

const buildPreviewEquipmentForItem = (equipment, item) => (
  item
    ? {
        ...(equipment || {}),
        [item.category]: item.slug,
      }
    : (equipment || {})
);

const buildEquippedItemsFromEquipment = (itemsBySlug, equipment) => ({
  frame: itemsBySlug[equipment?.frame] || null,
  background: itemsBySlug[equipment?.background] || null,
  badge: itemsBySlug[equipment?.badge] || null,
  effect: itemsBySlug[equipment?.effect] || null,
});

const patchLeaderboardEquipmentRows = (rows, nextEquipment, nextItems) =>
  (rows || []).map((entry) => (
    entry.isCurrentStudent
      ? {
          ...entry,
          cosmeticEquipment: {
            ...(entry.cosmeticEquipment || {}),
            ...nextEquipment,
          },
          equippedCosmeticItems: {
            ...(entry.equippedCosmeticItems || {}),
            ...nextItems,
          },
        }
      : entry
  ));

const normalizeGamificationError = (error) => {
  const rawMessage = error?.message || '';

  switch (rawMessage) {
    case 'item_not_owned':
      return {
        text: 'Ese accesorio ya no está en tu colección.',
        shouldRefresh: true,
      };
    case 'item_already_owned':
      return {
        text: 'Ya tienes ese accesorio en tu colección.',
        shouldRefresh: true,
      };
    case 'insufficient_coins':
      return {
        text: 'No tienes monedas suficientes para completar esa compra.',
        shouldRefresh: true,
      };
    case 'item_not_found':
      return {
        text: 'Ese accesorio ya no está disponible en la tienda.',
        shouldRefresh: true,
      };
    default:
      return {
        text: 'No pudimos completar la acción. Intenta de nuevo.',
        shouldRefresh: false,
      };
  }
};

const ProgressRing = ({ percent, level, title }) => (
  <div className="relative h-36 w-36 shrink-0 rounded-full p-2 shadow-2xl shadow-amber-400/10" style={buildRingStyle(percent)}>
    <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-white/10 bg-slate-950/95 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">Nivel</p>
      <p className="mt-1 text-4xl font-black text-white">{level}</p>
      <p className="mt-1 px-3 text-xs font-semibold text-slate-300">{title}</p>
    </div>
  </div>
);

ProgressRing.propTypes = {
  percent: PropTypes.number.isRequired,
  level: PropTypes.number.isRequired,
  title: PropTypes.string.isRequired,
};

const CoinAmount = ({ value, suffix = '', className = '', tone = 'default' }) => {
  const toneClass = tone === 'muted'
    ? 'text-slate-300'
    : tone === 'accent'
      ? 'text-rv-gold'
      : 'text-white';

  return (
    <span className={`inline-flex items-center gap-1.5 ${toneClass} ${className}`.trim()}>
      <FaCoins className="shrink-0 text-rv-gold" aria-hidden="true" />
      <span>{`${value}${suffix}`}</span>
    </span>
  );
};

CoinAmount.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  suffix: PropTypes.string,
  className: PropTypes.string,
  tone: PropTypes.oneOf(['default', 'muted', 'accent']),
};

const HighlightStat = ({ icon, label, value, helper, tone = 'default' }) => {
  const toneClass = tone === 'success'
    ? 'border-emerald-300/35 bg-emerald-900/15'
    : tone === 'warning'
      ? 'border-amber-300/35 bg-amber-900/15'
      : 'border-white/15 bg-black/20';

  return (
    <div className={`rounded-2xl border p-3 ${toneClass}`}>
      <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-200">
        <span className="text-rv-gold">{icon}</span>
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-300">{helper}</p>
    </div>
  );
};

HighlightStat.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  helper: PropTypes.string.isRequired,
  tone: PropTypes.oneOf(['default', 'success', 'warning']),
};

const PaginationControls = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/15 px-3 py-2">
      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-400">
        Pagina {page} de {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Anterior
        </Button>
        <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
          Siguiente
        </Button>
      </div>
    </div>
  );
};

PaginationControls.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

const ProgressDisclosure = ({ title, children }) => (
  <details className="mt-3 rounded-xl border border-white/15 bg-black/25 px-3">
    <summary className="cursor-pointer rounded-lg py-3 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold">
      {title}
    </summary>
    <div className="pb-3">{children}</div>
  </details>
);

ProgressDisclosure.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

const CosmeticCategoryFilters = ({ value, onChange }) => (
  <div role="group" aria-label="Tipos de accesorios" className="flex flex-wrap gap-2">
    {COSMETIC_CATEGORY_FILTERS.map(({ id, label }) => (
      <button
        key={id}
        type="button"
        aria-pressed={value === id}
        onClick={() => onChange(id)}
        className={`min-h-10 rounded-full border px-3 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold ${
          value === id ? 'border-rv-gold bg-rv-gold text-rv-dark' : 'border-white/15 bg-white/5 text-slate-200 hover:border-rv-gold/50'
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

CosmeticCategoryFilters.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

const StudentGamificationPanel = ({
  gamification, userId, onRefresh, onIdentityUpdated, loading = false, view = 'progress', relatedLink,
}) => {
  const isProgress = view === 'progress';
  const isStore = view === 'store';
  const title = isProgress ? 'Mi progreso' : isStore ? 'Tienda' : 'Mis accesorios';
  const profile = gamification?.profile;
  const identity = gamification?.identity || null;
  const achievements = gamification?.achievements || [];
  const lockedAchievements = gamification?.lockedAchievements || [];
  const secretAchievements = gamification?.secretAchievements || [];
  const discoveredHiddenRewards = gamification?.discoveredHiddenRewards || [];
  const hiddenRewardHints = gamification?.hiddenRewardHints || [];
  const surpriseChains = gamification?.surpriseChains || [];
  const challenges = gamification?.challenges || [];
  const campaigns = gamification?.campaigns || [];
  const recommendations = gamification?.recommendations || [];
  const strategicRoutes = gamification?.strategicRoutes || [];
  const upcomingChallenges = gamification?.upcomingChallenges || [];
  const nudges = gamification?.nudges || [];
  const xpLedger = gamification?.xpLedger || [];
  const currency = gamification?.currency || { balance: 0, totalEarned: 0, totalSpent: 0, ledger: [] };
  const cosmetics = gamification?.cosmetics || { items: [], equipment: {}, inventoryCount: 0 };
  const leaderboard = gamification?.leaderboard || [];
  const leaderboards = gamification?.leaderboards || [];
  const [selectedLeaderboardType, setSelectedLeaderboardType] = useState(() => readStoredValue(userId, 'leaderboard', 'overall'));
  const [progressView, setProgressView] = useState(() => {
    const savedView = readStoredValue(userId, 'panel-tab', 'summary');
    const initialView = savedView === 'goals' ? readStoredValue(userId, 'goals-tab', 'xp') : savedView;
    return PROGRESS_VIEWS.some((view) => view.id === initialView) ? initialView : 'summary';
  });
  const [selectedCompetitionFilter, setSelectedCompetitionFilter] = useState(() => readStoredValue(userId, 'competition-filter', 'all'));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStorePhotoFilter, setSelectedStorePhotoFilter] = useState('all');
  const [selectedStoreSort, setSelectedStoreSort] = useState(() => readStoredValue(userId, 'store-sort', 'featured'));
  const [showFullLeaderboard, setShowFullLeaderboard] = useState(false);
  const [sectionPages, setSectionPages] = useState({
    nudges: 1,
    xpLedger: 1,
    currencyLedger: 1,
    recommendations: 1,
    earnedAchievements: 1,
    secretAchievements: 1,
    discoveredHiddenRewards: 1,
    hiddenRewardHints: 1,
    surpriseChains: 1,
    lockedAchievements: 1,
    campaigns: 1,
    upcomingChallenges: 1,
    otherChallenges: 1,
    ownedCosmetics: 1,
    storeCosmetics: 1,
    leaderboard: 1,
  });
  const [previewItemSlug, setPreviewItemSlug] = useState('');
  const [cosmeticMessage, setCosmeticMessage] = useState(null);
  const [cosmeticActionSlug, setCosmeticActionSlug] = useState('');
  const cosmeticActionRef = useRef(false);
  const storeCosmetics = cosmetics.items || [];
  const storeCosmeticsBySlug = Object.fromEntries(storeCosmetics.map((item) => [item.slug, item]));

  useEffect(() => {
    writeStoredValue(userId, 'panel-tab', progressView);
  }, [progressView, userId]);

  useEffect(() => {
    writeStoredValue(userId, 'competition-filter', selectedCompetitionFilter);
  }, [selectedCompetitionFilter, userId]);

  useEffect(() => {
    writeStoredValue(userId, 'store-sort', selectedStoreSort);
  }, [selectedStoreSort, userId]);

  useEffect(() => {
    writeStoredValue(userId, 'leaderboard', selectedLeaderboardType);
  }, [selectedLeaderboardType, userId]);

  useEffect(() => {
    setSectionPage('storeCosmetics', 1);
    setSectionPage('ownedCosmetics', 1);
    setPreviewItemSlug('');
  }, [selectedCategory, selectedStorePhotoFilter, selectedStoreSort]);

  const setSectionPage = (section, page) => {
    setSectionPages((current) => ({
      ...current,
      [section]: page,
    }));
  };

  const filteredLeaderboards = selectedCompetitionFilter === 'all'
    ? leaderboards
    : leaderboards.filter((board) => getCompetitionFilterForBoard(board.type) === selectedCompetitionFilter);

  useEffect(() => {
    if (filteredLeaderboards.length === 0) {
      if (selectedLeaderboardType !== 'overall') {
        setSelectedLeaderboardType('overall');
      }
      return;
    }

    const currentStillVisible = filteredLeaderboards.some((board) => board.type === selectedLeaderboardType);
    if (!currentStillVisible) {
      setSelectedLeaderboardType(filteredLeaderboards[0].type);
    }
  }, [filteredLeaderboards, selectedLeaderboardType]);

  if (!profile) {
    return (
      <Card className="overflow-hidden border-amber-300/25 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.18),_transparent_32%),linear-gradient(180deg,_rgba(2,6,23,0.98),_rgba(15,23,42,0.94))]" padding="lg">
        <SectionHeader
          title={title}
          actions={relatedLink}
          icon={isProgress ? <FaTrophy /> : isStore ? <FaCoins /> : <FaLayerGroup />}
        />
        <EmptyState
          icon={<FaLayerGroup />}
          title={isProgress ? 'Tu progreso aparecerá aquí' : 'Esta sección estará disponible pronto'}
          description="Completa tu primera evaluación física para empezar a subir de nivel y desbloquear recompensas."
        />
      </Card>
    );
  }

  const progressPercent = clamp(Math.round(profile.progressPctToNextLevel || 0), 0, 100);
  const summary = profile.summary || {};
  const completedChallenges = challenges.filter((challenge) => challenge.isCompleted).length;
  const nextChallenge = getNextChallenge(challenges);
  const nextChallengePercent = nextChallenge?.targetValue
    ? clamp(Math.round((nextChallenge.progressValue / nextChallenge.targetValue) * 100), 0, 100)
    : 0;
  const jumpDelta = Number(summary.jumpDelta || 0);
  const strengthDelta = Number(summary.strengthDelta || 0);
  const testsCount = Number(summary.testsCount || 0);
  const paymentsCount = Number(summary.totalPayments || 0);
  const hasActivePayment = Boolean(summary.hasActivePayment);
  const paymentStatusLabel = summary.latestPaymentStatus
    ? formatStatusLabel(summary.latestPaymentStatus)
    : 'Sin registro';
  const strengthTotal = Number(summary.strengthTotal || 0);
  const activeLeaderboard = filteredLeaderboards.find((entry) => entry.type === selectedLeaderboardType)
    || filteredLeaderboards.find((entry) => entry.type === 'overall')
    || filteredLeaderboards[0]
    || (leaderboard.length > 0
      ? {
          type: 'overall',
          title: 'Progreso general',
          description: 'Mira quién ha ganado más puntos.',
          unit: 'puntos',
          scoreLabel: 'Puntaje',
          currentStudentRank: leaderboard.find((entry) => entry.isCurrentStudent)?.rankPosition || null,
          totalParticipants: leaderboard.length,
          rows: leaderboard,
        }
      : null);
  const rankingPosition = activeLeaderboard?.currentStudentRank || leaderboard.find((entry) => entry.isCurrentStudent)?.rankPosition || null;
  const activeLeaderboardRows = activeLeaderboard?.rows || [];
  const featuredLeaderboardRows = activeLeaderboardRows.slice(0, 3);
  const leaderboardLeader = activeLeaderboardRows[0] || null;
  const currentStudentLeaderboardEntry = activeLeaderboardRows.find((entry) => entry.isCurrentStudent) || null;
  const rivalEntry = currentStudentLeaderboardEntry
    ? activeLeaderboardRows.find((entry) => entry.rankPosition === Math.max(currentStudentLeaderboardEntry.rankPosition - 1, 1))
    : activeLeaderboardRows[1] || activeLeaderboardRows[0] || null;
  const rivalGap = currentStudentLeaderboardEntry && rivalEntry && rivalEntry.studentId !== currentStudentLeaderboardEntry.studentId
    ? Math.max(Number(rivalEntry.score || 0) - Number(currentStudentLeaderboardEntry.score || 0), 0)
    : 0;
  const currentTitle = identity?.equippedTitle || null;
  const currentStage = identity?.currentStage || null;
  const stageHistory = identity?.stageHistory || [];
  const categoryItems = storeCosmetics.filter((item) => selectedCategory === 'all' || item.category === selectedCategory);
  const ownedCosmetics = categoryItems.filter((item) => item.isOwned);
  const filteredStoreCosmetics = categoryItems
    .filter((item) => (selectedStorePhotoFilter === 'all' ? true : item.photoFocus === selectedStorePhotoFilter))
    .sort((left, right) => compareStoreCosmetics(left, right, selectedStoreSort));
  const pagedNudges = paginateItems(nudges, sectionPages.nudges);
  const pagedXpLedger = paginateItems(xpLedger, sectionPages.xpLedger);
  const pagedCurrencyLedger = paginateItems(currency.ledger || [], sectionPages.currencyLedger);
  const pagedRecommendations = paginateItems(recommendations, sectionPages.recommendations);
  const pagedEarnedAchievements = paginateItems(achievements, sectionPages.earnedAchievements);
  const pagedSecretAchievements = paginateItems(secretAchievements, sectionPages.secretAchievements);
  const pagedDiscoveredHiddenRewards = paginateItems(discoveredHiddenRewards, sectionPages.discoveredHiddenRewards);
  const pagedHiddenRewardHints = paginateItems(hiddenRewardHints, sectionPages.hiddenRewardHints);
  const pagedSurpriseChains = paginateItems(surpriseChains, sectionPages.surpriseChains);
  const pagedLockedAchievements = paginateItems(lockedAchievements, sectionPages.lockedAchievements);
  const pagedCampaigns = paginateItems(campaigns, sectionPages.campaigns);
  const pagedUpcomingChallenges = paginateItems(upcomingChallenges, sectionPages.upcomingChallenges);
  const otherChallenges = challenges.filter((challenge) => challenge !== nextChallenge);
  const pagedOtherChallenges = paginateItems(otherChallenges, sectionPages.otherChallenges);
  const pagedOwnedCosmetics = paginateItems(ownedCosmetics, sectionPages.ownedCosmetics);
  const pagedStoreCosmetics = paginateItems(filteredStoreCosmetics, sectionPages.storeCosmetics);
  const pagedExpandedLeaderboardRows = paginateItems(activeLeaderboardRows.slice(3), sectionPages.leaderboard);
  const previewItem = previewItemSlug ? storeCosmeticsBySlug[previewItemSlug] || null : null;
  const previewEquipment = buildPreviewEquipmentForItem(cosmetics.equipment, previewItem);
  const previewEquippedItems = buildEquippedItemsFromEquipment(storeCosmeticsBySlug, previewEquipment);
  const previewAvatarUrl = buildAvatarUrl({
    seed: `${identity?.studentId || userId || 'student'}-${identity?.displayName || 'estudiante'}`,
    style: identity?.avatarStyle || 'adventurer-neutral',
    modelSlug: identity?.avatarModelSlug || identity?.avatarModelMeta?.slug || null,
    equipment: previewEquipment,
  });
  const previewProfileImageUrl = identity?.profileImageMode === 'photo' && identity?.profilePhotoUrl
    ? identity.profilePhotoUrl
    : previewAvatarUrl;
  const equippedNames = Object.values(buildEquippedItemsFromEquipment(storeCosmeticsBySlug, cosmetics.equipment || {}))
    .filter(Boolean)
    .map((item) => item.name)
    .join(' · ');
  const currentProfileImageUrl = identity?.profileImageMode === 'photo' && identity?.profilePhotoUrl
    ? identity.profilePhotoUrl
    : buildAvatarUrl({
        seed: `${identity?.studentId || userId || 'student'}-${identity?.displayName || 'estudiante'}`,
        style: identity?.avatarStyle || 'adventurer-neutral',
        modelSlug: identity?.avatarModelSlug || identity?.avatarModelMeta?.slug || null,
        equipment: cosmetics.equipment || {},
      });
  const applyGamificationPatch = (patchBuilder) => {
    if (typeof onIdentityUpdated !== 'function') {
      return;
    }

    onIdentityUpdated((current) => {
      if (!current) {
        return current;
      }

      const nextState = typeof patchBuilder === 'function' ? patchBuilder(current) : patchBuilder;
      return nextState || current;
    });
  };

  const handlePurchaseCosmetic = async (itemSlug) => {
    if (!userId || cosmeticActionRef.current || loading) return;
    cosmeticActionRef.current = true;
    setCosmeticActionSlug(itemSlug);
    setCosmeticMessage(null);
    try {
      const purchaseResult = await gamificationService.purchaseCosmeticItem({ userId, itemSlug });
      applyGamificationPatch((current) => {
        const currentItems = current?.cosmetics?.items || [];
        const purchasedItem = currentItems.find((entry) => entry.slug === itemSlug);
        const priceCoins = Number(purchaseResult?.priceCoins ?? purchasedItem?.priceCoins ?? 0);
        const nextBalance = Number(purchaseResult?.wallet?.balance ?? Math.max(Number(current?.currency?.balance || 0) - priceCoins, 0));
        const ledgerEntry = purchaseResult?.ledgerEntry || {
          id: `purchase-${itemSlug}-${Date.now()}`, sourceType: 'cosmetic_purchase', sourceRef: itemSlug,
          label: 'Compra de accesorio', description: `Compraste ${purchasedItem?.name || itemSlug} para tu perfil.`,
          coinsDelta: -priceCoins, occurredAt: new Date().toISOString(),
        };
        const nextCurrency = {
          ...(current.currency || {}),
          balance: nextBalance,
          totalEarned: Number(purchaseResult?.wallet?.totalEarned ?? current?.currency?.totalEarned ?? 0),
          totalSpent: Number(purchaseResult?.wallet?.totalSpent ?? (Number(current?.currency?.totalSpent || 0) + priceCoins)),
          ledger: [ledgerEntry, ...(current?.currency?.ledger || []).filter((entry) => entry.id !== ledgerEntry.id)],
        };
        const nextItems = recalculateStoreAffordability(
          currentItems.map((entry) => (
            entry.slug === itemSlug
              ? {
                  ...entry,
                  isOwned: true,
                  isLocked: false,
                  canPurchase: false,
                }
              : entry
          )),
          nextBalance,
        );

        return {
          ...current,
          currency: nextCurrency,
          cosmetics: {
            ...(current.cosmetics || {}),
            ...nextCurrency,
            items: nextItems,
            inventoryCount: nextItems.filter((entry) => entry.isOwned).length,
          },
        };
      });
      setCosmeticMessage({ tone: 'success', text: '¡Ya es tuyo! Encuéntralo en Mis accesorios.' });
    } catch (error) {
      console.error('Error comprando item cosmetico:', error);
      const normalizedError = normalizeGamificationError(error);
      if (normalizedError.shouldRefresh && typeof onRefresh === 'function') {
        await onRefresh();
      }
      setCosmeticMessage({ tone: 'warning', text: normalizedError.text });
    } finally {
      cosmeticActionRef.current = false;
      setCosmeticActionSlug('');
    }
  };

  const handleEquipCosmetic = async (itemSlug) => {
    if (!userId || cosmeticActionRef.current || loading) return;
    cosmeticActionRef.current = true;
    setCosmeticActionSlug(itemSlug);
    setCosmeticMessage(null);
    try {
      const equipResult = await gamificationService.equipCosmeticItem({ userId, itemSlug });
      applyGamificationPatch((current) => {
        const currentItems = current?.cosmetics?.items || [];
        const equippedItem = currentItems.find((entry) => entry.slug === itemSlug);
        const category = equipResult?.category || equippedItem?.category;

        if (!category) {
          return current;
        }

        const nextItems = currentItems.map((entry) => (
          entry.category === category
            ? {
                ...entry,
                isEquipped: entry.slug === itemSlug,
              }
            : entry
        ));
        const nextEquipment = {
          ...(current?.cosmetics?.equipment || {}),
          [category]: itemSlug,
        };
        const nextEquippedItems = {
          ...(current?.cosmetics?.equippedItems || {}),
          [category]: equippedItem || null,
        };

        return {
          ...current,
          cosmetics: {
            ...(current.cosmetics || {}),
            items: nextItems,
            equipment: nextEquipment,
            equippedItems: nextEquippedItems,
          },
          leaderboards: (current.leaderboards || []).map((board) => ({
            ...board,
            rows: patchLeaderboardEquipmentRows(board.rows, {
              [`${category}_item_slug`]: itemSlug,
            }, { [category]: equippedItem || null }),
          })),
          leaderboard: patchLeaderboardEquipmentRows(current.leaderboard || [], {
            [`${category}_item_slug`]: itemSlug,
          }, { [category]: equippedItem || null }),
        };
      });
      setPreviewItemSlug('');
      setCosmeticMessage({ tone: 'success', text: '¡Listo! Ya aparece en tu perfil.' });
    } catch (error) {
      console.error('Error equipando item cosmetico:', error);
      const normalizedError = normalizeGamificationError(error);
      if (normalizedError.shouldRefresh && typeof onRefresh === 'function') {
        await onRefresh();
      }
      setCosmeticMessage({ tone: 'warning', text: normalizedError.text });
    } finally {
      cosmeticActionRef.current = false;
      setCosmeticActionSlug('');
    }
  };

  const handleUnequipCosmetic = async (category) => {
    if (!userId || cosmeticActionRef.current || loading) return;
    cosmeticActionRef.current = true;
    setCosmeticActionSlug(category);
    setCosmeticMessage(null);
    try {
      await gamificationService.unequipCosmeticItem({ userId, category });
      applyGamificationPatch((current) => {
        const nextItems = (current?.cosmetics?.items || []).map((entry) => (
          entry.category === category
            ? {
                ...entry,
                isEquipped: false,
              }
            : entry
        ));
        const nextEquipment = {
          ...(current?.cosmetics?.equipment || {}),
          [category]: null,
        };
        const nextEquippedItems = {
          ...(current?.cosmetics?.equippedItems || {}),
          [category]: null,
        };

        return {
          ...current,
          cosmetics: {
            ...(current.cosmetics || {}),
            items: nextItems,
            equipment: nextEquipment,
            equippedItems: nextEquippedItems,
          },
          leaderboards: (current.leaderboards || []).map((board) => ({
            ...board,
            rows: patchLeaderboardEquipmentRows(board.rows, {
              [`${category}_item_slug`]: null,
            }, { [category]: null }),
          })),
          leaderboard: patchLeaderboardEquipmentRows(current.leaderboard || [], {
            [`${category}_item_slug`]: null,
          }, { [category]: null }),
        };
      });
      setPreviewItemSlug((current) => {
        const currentPreview = current ? storeCosmeticsBySlug[current] : null;
        return currentPreview?.category === category ? '' : current;
      });
      setCosmeticMessage({ tone: 'success', text: 'Quitaste el accesorio de tu perfil.' });
    } catch (error) {
      console.error('Error desequipando item cosmetico:', error);
      const normalizedError = normalizeGamificationError(error);
      if (normalizedError.shouldRefresh && typeof onRefresh === 'function') {
        await onRefresh();
      }
      setCosmeticMessage({ tone: 'warning', text: normalizedError.text });
    } finally {
      cosmeticActionRef.current = false;
      setCosmeticActionSlug('');
    }
  };

  return (
    <Card className="overflow-hidden border-amber-300/25 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.18),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.14),_transparent_26%),linear-gradient(180deg,_rgba(2,6,23,0.99),_rgba(15,23,42,0.96))]" padding="lg">
      <SectionHeader
        title={title}
        subtitle={isProgress ? undefined : isStore
          ? 'Usa tus monedas para conseguir marcos, fondos, insignias y efectos para tu perfil.'
          : 'Elige qué marcos, fondos, insignias y efectos quieres usar en tu perfil.'}
        icon={isProgress ? <FaTrophy /> : isStore ? <FaCoins /> : <FaLayerGroup />}
        actions={!isProgress && (
          <div className="flex flex-wrap items-center gap-2">
            {isStore && <StatusBadge tone="info"><CoinAmount value={currency.balance || 0} suffix=" monedas" tone="accent" /></StatusBadge>}
            {relatedLink}
          </div>
        )}
      />

      {isProgress && (
        <div role="group" aria-label="Vistas de mi progreso" className="flex flex-wrap gap-1.5 rounded-xl border border-white/15 bg-black/25 p-1.5">
          {PROGRESS_VIEWS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              data-guide-id={`student-progress-tab-${id}`}
              onClick={() => setProgressView(id)}
              aria-pressed={progressView === id}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold tablet:px-4 tablet:text-sm ${
                progressView === id ? 'bg-rv-gold text-rv-dark' : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon aria-hidden="true" className="shrink-0" />
              {label}
            </button>
          ))}
        </div>
      )}

      {cosmeticMessage ? (
        <div role="status" aria-live="polite" className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${cosmeticMessage.tone === 'success' ? 'border-emerald-300/35 bg-emerald-900/15 text-emerald-100' : 'border-amber-300/35 bg-amber-900/15 text-amber-100'}`}>
          {cosmeticMessage.text}
        </div>
      ) : null}

      {isProgress && progressView === 'summary' && (
        <>
          <div className="mt-4 grid gap-4 desktop:grid-cols-[1.15fr_0.85fr]">
            <div className="relative overflow-hidden rounded-[28px] border border-amber-300/30 bg-[linear-gradient(135deg,_rgba(245,158,11,0.22),_rgba(15,23,42,0.15)_45%,_rgba(34,197,94,0.14))] p-5 shadow-[0_22px_70px_-35px_rgba(245,158,11,0.55)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(255,255,255,0.12),_transparent_26%),radial-gradient(circle_at_85%_18%,_rgba(255,255,255,0.08),_transparent_20%)]" />
              <div className="relative flex flex-col gap-5 desktop:flex-row desktop:items-center desktop:justify-between">
                <div className="max-w-xl">
                  <h3 className="text-3xl font-black text-white mobile:text-4xl">
                    {profile.totalXp} puntos ganados
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <StatusBadge tone="info">{identity?.displayName || 'Sin apodo'}</StatusBadge>
                    {currentTitle?.name ? <StatusBadge tone="success">{currentTitle.name}</StatusBadge> : null}
                  </div>
                  <p className="mt-2 max-w-lg text-sm text-slate-100 mobile:text-base">
                    {profile.xpToNextLevel > 0
                      ? `Te faltan ${profile.xpToNextLevel} puntos para llegar a ${profile.nextLevel}.`
                      : 'Ya alcanzaste el nivel más alto disponible por ahora.'}
                  </p>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-100">
                        Avance al siguiente nivel
                      </span>
                      <span className="text-sm font-black text-white">{progressPercent}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-black/25">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,_#f59e0b,_#facc15,_#34d399)] shadow-[0_0_18px_rgba(250,204,21,0.45)] transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                      <span>{profile.currentLevelMinXp} puntos</span>
                      <span>{profile.nextLevelMinXp ? `${profile.nextLevelMinXp} puntos` : 'Tope actual'}</span>
                    </div>
                  </div>
                </div>

                <div className="relative flex items-center justify-center">
                  <ProgressRing percent={progressPercent} level={profile.currentLevel} title={profile.levelTitle} />
                </div>
              </div>
            </div>

            <div className="grid gap-3 grid-cols-2 desktop:grid-cols-1">
              <HighlightStat
                icon={<FaFire />}
                label="Racha activa"
                value={`${profile.activeStreak} mes${profile.activeStreak === 1 ? '' : 'es'}`}
                helper={`Tu mejor racha es de ${profile.longestStreak} mes${profile.longestStreak === 1 ? '' : 'es'}.`}
                tone={profile.activeStreak > 0 ? 'success' : 'warning'}
              />
              <HighlightStat
                icon={<FaCoins />}
                label="Monedas"
                value={`${currency.balance || 0}`}
                helper="Usa tus monedas para personalizar tu perfil."
                tone={(currency.balance || 0) > 0 ? 'success' : 'default'}
              />
            </div>
          </div>
          <ProgressDisclosure title="Más sobre mi avance">
            <div className="grid gap-3 tablet:grid-cols-2">
              <HighlightStat
                icon={<FaCalendarCheck />}
                label="Días seguidos"
                value={`${profile.summary?.weekdayAttendanceStreak || 0} día${(profile.summary?.weekdayAttendanceStreak || 0) === 1 ? '' : 's'}`}
                helper="Cuenta tus días de entrenamiento entre semana."
                tone={(profile.summary?.weekdayAttendanceStreak || 0) > 0 ? 'success' : 'default'}
              />
              <HighlightStat
                icon={<FaShieldAlt />}
                label="Mensualidad"
                value={hasActivePayment ? 'Activa' : 'Por revisar'}
                helper={hasActivePayment ? 'Tu cobertura vigente suma a tu progreso.' : 'Pon tu mensualidad al día para seguir sumando.'}
                tone={hasActivePayment ? 'success' : 'warning'}
              />
            </div>
            {currentStage && (
              <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
                <div className="grid gap-4 desktop:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-3xl border border-rv-gold/25 bg-[linear-gradient(135deg,_rgba(245,158,11,0.14),_rgba(15,23,42,0.2)_55%,_rgba(34,197,94,0.08))] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-100">Etapa del atleta</p>
                    <p className="mt-3 text-3xl font-black text-white">{currentStage.currentStageName || currentStage.currentStageSlug}</p>
                    {currentStage.currentStageDescription ? (
                      <p className="mt-2 text-sm text-slate-200">{currentStage.currentStageDescription}</p>
                    ) : null}
                    <p className="mt-3 text-sm font-semibold text-rv-gold">{currentStage.progressHint}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">Lo que cuenta para tu etapa</p>
                    <div className="mt-3 grid gap-3 mobile:grid-cols-2">
                      <MiniInsight
                        icon={<FaChartLine />}
                        label="Evaluaciones"
                        value={`${currentStage.metadata?.tests?.current || 0}`}
                        helper={`Meta: ${currentStage.metadata?.tests?.required || 0}`}
                      />
                      <MiniInsight
                        icon={<FaCalendarCheck />}
                        label="Asistencias"
                        value={`${currentStage.metadata?.attendances?.current || 0}`}
                        helper={`Meta: ${currentStage.metadata?.attendances?.required || 0}`}
                      />
                      <MiniInsight
                        icon={<FaCoins />}
                        label="Pagos"
                        value={`${currentStage.metadata?.payments?.current || 0}`}
                        helper={`Meta: ${currentStage.metadata?.payments?.required || 0}`}
                      />
                      <MiniInsight
                        icon={<FaMedal />}
                        label="Logros"
                        value={`${currentStage.metadata?.achievements?.current || 0}`}
                        helper={`Meta: ${currentStage.metadata?.achievements?.required || 0}`}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <h3 className="mb-3 mt-4 text-base font-bold text-white">Mis evaluaciones</h3>
            <div className="grid gap-3 mobile:grid-cols-2">
              <MiniInsight
                icon={<FaChartLine />}
                label="Salto con carrera"
                value={`${jumpDelta > 0 ? '+' : ''}${jumpDelta} cm`}
                helper="Comparado con tu primera marca."
              />
              <MiniInsight
                icon={<FaBolt />}
                label="Mejora de fuerza"
                value={`${strengthDelta > 0 ? '+' : ''}${strengthDelta} reps`}
                helper="Tu mejor mejora en repeticiones."
              />
              <MiniInsight
                icon={<FaFlagCheckered />}
                label="Evaluaciones registradas"
                value={`${testsCount}`}
                helper="Suma puntos con tus evaluaciones."
              />
              <MiniInsight
                icon={<FaFire />}
                label="Este mes"
                value={`${summary.currentMonthTests || 0} test${summary.currentMonthTests === 1 ? '' : 's'}`}
                helper="Tus evaluaciones del mes actual."
              />
              <MiniInsight
                icon={<FaShieldAlt />}
                label="Mensualidades"
                value={`${paymentsCount}`}
                helper={`Estado actual: ${paymentStatusLabel}.`}
              />
              <MiniInsight
                icon={<FaBolt />}
                label="Fuerza total"
                value={`${strengthTotal}`}
                helper="Suma de tus pruebas de fuerza."
              />
            </div>
          </ProgressDisclosure>
        </>
      )}

      {!isProgress && !isStore && (
        <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
          <div className="grid gap-3 desktop:grid-cols-[minmax(210px,1fr)_2fr]">
              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-950/20 p-3 desktop:self-start">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-100">Vista previa</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {previewItem ? `Así queda ${previewItem.name} en tu perfil.` : 'Así se ve tu perfil ahora.'}
                    </p>
                  </div>
                  {previewItem ? (
                    <Button variant="secondary" size="sm" onClick={() => setPreviewItemSlug('')}>
                      Volver a mi estilo actual
                    </Button>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <IdentityPortrait
                    imageUrl={previewProfileImageUrl}
                    displayName={identity?.displayName || 'estudiante'}
                    equipment={previewEquipment}
                    equippedItems={previewEquippedItems}
                    size="md"
                    showBadgeLabel
                  />
                  {!previewItem && <p className="min-w-0 flex-1 text-sm text-slate-300">{equippedNames || 'Todavía no estás usando accesorios.'}</p>}
                </div>
              </div>

              <div className="min-w-0 space-y-3">
                <CosmeticCategoryFilters value={selectedCategory} onChange={setSelectedCategory} />
                {ownedCosmetics.length > 0 ? pagedOwnedCosmetics.items.map((item) => (
                  <div key={`owned-${item.slug}`} className="rounded-2xl border border-white/10 bg-slate-950/80 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">{item.name}</p>
                        <p className="mt-1 text-xs text-slate-300">{item.description}</p>
                      </div>
                      <StatusBadge tone={item.isEquipped ? 'success' : 'info'}>
                        {item.isEquipped ? 'En uso' : 'Disponible'}
                      </StatusBadge>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{COSMETIC_SLOT_LABELS[item.category] || item.category}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-pressed={previewItemSlug === item.slug}
                          onClick={() => setPreviewItemSlug((current) => current === item.slug ? '' : item.slug)}
                        >
                          Probar
                        </Button>
                        {item.isEquipped ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={Boolean(cosmeticActionSlug) || loading}
                            onClick={() => handleUnequipCosmetic(item.category)}
                          >
                            <FaSyncAlt className={`mr-2 ${cosmeticActionSlug === item.category ? 'animate-spin' : ''}`} />
                            Quitar
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={Boolean(cosmeticActionSlug) || loading}
                            onClick={() => handleEquipCosmetic(item.slug)}
                          >
                            <FaSyncAlt className={`mr-2 ${cosmeticActionSlug === item.slug ? 'animate-spin' : ''}`} />
                            Usar
                          </Button>
                      )}
                    </div>
                  </div>
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-5 text-sm text-slate-300">
                  {selectedCategory === 'all'
                    ? 'Todavía no tienes accesorios. Encuentra tu primero en la tienda.'
                    : 'Todavía no tienes accesorios de este tipo.'}
                </div>
              )}
              <PaginationControls
                page={pagedOwnedCosmetics.page}
                totalPages={pagedOwnedCosmetics.totalPages}
                onChange={(page) => setSectionPage('ownedCosmetics', page)}
              />
            </div>
        </div>
      </Card>
      )}

      {isStore && (
      <>
        <div className="mt-4 space-y-4">
            <div className="space-y-3 rounded-xl border border-white/15 bg-black/25 p-3">
              <CosmeticCategoryFilters value={selectedCategory} onChange={setSelectedCategory} />
              <details className="rounded-lg border border-white/10 bg-white/5 px-3">
                <summary className="cursor-pointer rounded py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold">
                  Más filtros y orden{selectedStorePhotoFilter !== 'all' ? ' · 1 filtro activo' : ''}
                </summary>
                <div className="grid gap-3 pb-3 mobile:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Dónde se ve</span>
                    <select
                      value={selectedStorePhotoFilter}
                      onChange={(event) => setSelectedStorePhotoFilter(event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/85 px-3 py-3 text-sm text-white outline-none transition focus:border-cyan-300/45"
                    >
                      {COSMETIC_PHOTO_FILTERS.map((option) => (
                        <option key={option.id} value={option.id}>{option.label}</option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Ordenar por</span>
                    <select
                      value={selectedStoreSort}
                      onChange={(event) => setSelectedStoreSort(event.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/85 px-3 py-3 text-sm text-white outline-none transition focus:border-cyan-300/45"
                    >
                      {COSMETIC_SORT_OPTIONS.map((option) => (
                        <option key={option.id} value={option.id}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </details>
            </div>

            <div className="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-3">
              {pagedStoreCosmetics.items.map((item) => {
                  const itemPreviewEquipment = buildPreviewEquipmentForItem(cosmetics.equipment, item);
                  const itemPreviewEquippedItems = buildEquippedItemsFromEquipment(storeCosmeticsBySlug, itemPreviewEquipment);
                  const photoNotice = getCosmeticPhotoNotice(item.category, identity?.profileImageMode);

                  return (
                    <div
                      key={item.slug}
                      className={`flex min-w-0 flex-col rounded-3xl border p-4 ${
                        item.isLocked
                          ? 'border-fuchsia-300/25 bg-fuchsia-950/10'
                          : 'border-white/10 bg-black/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-base font-black text-white">{item.name}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-rv-gold">{RARITY_LABELS[item.rarity] || item.rarity}</p>
                            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                              {COSMETIC_SLOT_LABELS[item.category] || item.category}
                            </span>
                          </div>
                        </div>
                        <StatusBadge tone={item.isOwned ? 'success' : item.isLocked ? 'warning' : item.canAfford ? 'info' : 'warning'}>
                          {item.isOwned ? (item.isEquipped ? 'En uso' : 'Tuyo') : item.isLocked ? 'Bloqueado' : item.priceCoins === 0 ? 'Gratis' : <CoinAmount value={item.priceCoins} suffix=" monedas" tone="accent" />}
                        </StatusBadge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-200">{item.description}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3">
                        <IdentityPortrait
                          imageUrl={currentProfileImageUrl}
                          displayName={identity?.displayName || 'estudiante'}
                          equipment={itemPreviewEquipment}
                          equippedItems={itemPreviewEquippedItems}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white">Así se vería en tu perfil</p>
                          {photoNotice && <p className="mt-1 text-xs text-slate-300">{photoNotice}</p>}
                        </div>
                      </div>

                      {item.isLocked && item.unlockHint && <p className="mt-2 text-sm text-amber-100">{item.unlockHint}</p>}

                      <div className="mt-auto flex flex-wrap gap-2 pt-3">
                        {item.isOwned ? (
                          item.isEquipped ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={Boolean(cosmeticActionSlug) || loading}
                              onClick={() => handleUnequipCosmetic(item.category)}
                            >
                              <FaSyncAlt className={`mr-2 ${cosmeticActionSlug === item.category ? 'animate-spin' : ''}`} />
                              Quitar
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={Boolean(cosmeticActionSlug) || loading}
                              onClick={() => handleEquipCosmetic(item.slug)}
                            >
                              <FaSyncAlt className={`mr-2 ${cosmeticActionSlug === item.slug ? 'animate-spin' : ''}`} />
                              Usar
                            </Button>
                          )
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!item.canPurchase || Boolean(cosmeticActionSlug) || loading}
                            onClick={() => handlePurchaseCosmetic(item.slug)}
                          >
                            {cosmeticActionSlug === item.slug ? 'Comprando...' : item.isLocked ? 'Bloqueado' : !item.canAfford ? `Faltan ${Math.max(item.priceCoins - Number(currency.balance || 0), 0)} monedas` : item.priceCoins === 0 ? 'Obtener gratis' : 'Comprar ahora'}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
              })}
            </div>

            {pagedStoreCosmetics.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-5 text-sm text-slate-300">
                No hay accesorios con esos filtros. Prueba con otra categoría o quita los filtros.
              </div>
            ) : null}

            <PaginationControls
              page={pagedStoreCosmetics.page}
              totalPages={pagedStoreCosmetics.totalPages}
              onChange={(page) => setSectionPage('storeCosmetics', page)}
            />
        </div>
      <details className="mt-5 rounded-xl border border-white/15 bg-black/25 p-3">
        <summary className="cursor-pointer rounded-lg px-2 py-2 text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold">
          Historial de monedas
        </summary>
        <div className="mt-3 grid gap-3 desktop:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-3xl border border-emerald-300/20 bg-[linear-gradient(135deg,_rgba(16,185,129,0.14),_rgba(15,23,42,0.18)_55%,_rgba(245,158,11,0.12))] p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">Tu saldo</p>
            <div className="mt-3 text-4xl font-black text-white">
              <CoinAmount value={currency.balance || 0} />
            </div>
            <div className="mt-4 grid gap-3 mobile:grid-cols-2">
              <MiniInsight
                icon={<FaCoins />}
                label="Ganadas"
                value={`${Number(currency.totalEarned || currency.total_earned || 0)}`}
                helper="Todo lo que ya acumulaste."
              />
              <MiniInsight
                icon={<FaShieldAlt />}
                label="Gastadas"
                value={`${Number(currency.totalSpent || currency.total_spent || 0)}`}
                helper={Number(currency.totalSpent || currency.total_spent || 0) > 0
                  ? 'Monedas que usaste en la tienda.'
                  : 'Todavía no has usado monedas.'}
              />
            </div>
            <p className="mt-4 text-sm text-slate-200">
              Usa tus monedas para personalizar tu perfil.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Movimientos</p>
                {currency.ledger?.length > 0 ? (
                  <div className="mt-3 space-y-2">
                {pagedCurrencyLedger.items.map((entry) => (
                  <div key={`${entry.id || entry.sourceRef || entry.occurredAt}-${entry.label}`} className="rounded-2xl border border-white/10 bg-slate-950/80 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white">{entry.label}</p>
                        <p className="mt-1 text-xs text-slate-300">{entry.description}</p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                          {entry.occurredAt ? formatDate(entry.occurredAt) : 'Recompensa'}
                        </p>
                      </div>
                      <StatusBadge tone={Number(entry.coinsDelta || 0) >= 0 ? 'success' : 'warning'}>
                        <CoinAmount
                          value={Number(entry.coinsDelta || 0) >= 0 ? `+${entry.coinsDelta}` : `${entry.coinsDelta}`}
                          tone="accent"
                        />
                      </StatusBadge>
                    </div>
                  </div>
                ))}
                <PaginationControls
                  page={pagedCurrencyLedger.page}
                  totalPages={pagedCurrencyLedger.totalPages}
                  onChange={(page) => setSectionPage('currencyLedger', page)}
                />
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Todavía no tienes movimientos.</p>
            )}
          </div>
        </div>
      </details>
      </>
      )}

      {isProgress && progressView === 'xp' && (
        <>
        <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
          <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
            <FaBolt className="text-rv-gold" />
            Historial de puntos
          </h3>
          {xpLedger.length > 0 ? (
            <div className="mt-3 space-y-2">
              {pagedXpLedger.items.map((entry) => (
                <div key={`${entry.id || entry.sourceRef || entry.occurredAt}-${formatPointsText(entry.label)}`} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">{formatPointsText(entry.label)}</p>
                      <p className="mt-1 text-xs text-slate-300">{formatPointsText(entry.description)}</p>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        {formatDate(entry.occurredAt)}
                      </p>
                    </div>
                    <StatusBadge tone="success">+{entry.xpDelta} puntos</StatusBadge>
                  </div>
                </div>
              ))}
              <PaginationControls
                page={pagedXpLedger.page}
                totalPages={pagedXpLedger.totalPages}
                onChange={(page) => setSectionPage('xpLedger', page)}
              />
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-300">Todavía no tienes actividades con puntos en el historial.</p>
          )}
        </Card>
        <ProgressDisclosure title="Ideas para sumar puntos">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            {nudges.length > 0 ? (
              <div className="mt-3 grid gap-3 desktop:grid-cols-3">
                {pagedNudges.items.map((nudge) => (
                  <div
                    key={nudge.id}
                    className={`rounded-2xl border p-4 ${
                      nudge.tone === 'success'
                        ? 'border-emerald-300/35 bg-emerald-900/15'
                        : nudge.tone === 'warning'
                          ? 'border-amber-300/35 bg-amber-900/15'
                          : 'border-cyan-300/30 bg-cyan-900/15'
                    }`}
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-200">{nudge.title}</p>
                    <p className="mt-2 text-sm font-semibold text-white">{nudge.message}</p>
                    <p className="mt-3 text-xs font-bold text-rv-gold">{nudge.cta}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Sigue entrenando. Cuando haya una oportunidad clara de avance, te la mostraremos aqui.</p>
            )}
            <PaginationControls
              page={pagedNudges.page}
              totalPages={pagedNudges.totalPages}
              onChange={(page) => setSectionPage('nudges', page)}
            />
          </Card>
        </ProgressDisclosure>
        </>
      )}

      {isProgress && progressView === 'challenges' && (
        <>
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
              <FaShieldAlt className="text-rv-gold" />
              Tu próximo reto
            </h3>
            {challenges.length > 0 && (
              <p className="mt-1 text-sm text-slate-300">{completedChallenges} de {challenges.length} retos completados</p>
            )}

            {nextChallenge ? (
              <div className="mt-3 rounded-2xl border border-cyan-300/25 bg-cyan-500/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-black text-white">{nextChallenge.title}</p>
                  <StatusBadge tone="info">
                    {nextChallenge.progressValue}/{nextChallenge.targetValue}
                  </StatusBadge>
                </div>
                <p className="mt-2 text-sm text-slate-100">{nextChallenge.description}</p>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
                    <span>Avance del reto</span>
                    <span>{nextChallengePercent}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-black/25">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(90deg,_#22d3ee,_#38bdf8,_#f59e0b)] transition-all duration-500"
                      style={{ width: `${nextChallengePercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Por ahora estás al día con tus retos.</p>
            )}
          </Card>
        {otherChallenges.length > 0 && (
          <ProgressDisclosure title="Otros retos">
            <ul className="space-y-2">
              {pagedOtherChallenges.items.map((challenge) => (
                <li key={challenge.slug} className="rounded-xl border border-white/10 bg-black/25 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-white">{challenge.title}</p>
                    <StatusBadge tone={challenge.isCompleted ? 'success' : 'info'}>
                      {challenge.isCompleted ? 'Completado' : `${challenge.progressValue}/${challenge.targetValue}`}
                    </StatusBadge>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{challenge.description}</p>
                </li>
              ))}
            </ul>
            <PaginationControls
              page={pagedOtherChallenges.page}
              totalPages={pagedOtherChallenges.totalPages}
              onChange={(page) => setSectionPage('otherChallenges', page)}
            />
          </ProgressDisclosure>
        )}
        <ProgressDisclosure title="Eventos del club">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            {campaigns.length > 0 ? (
              <div className="mt-3 grid gap-3 desktop:grid-cols-2">
                {pagedCampaigns.items.map((campaign) => (
                  <div key={campaign.slug} className="rounded-3xl border border-orange-300/20 bg-[linear-gradient(135deg,_rgba(249,115,22,0.10),_rgba(15,23,42,0.18)_55%,_rgba(234,179,8,0.08))] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-100">
                          {campaign.focusArea} · {campaign.windowType === 'weekly' ? 'Semanal' : campaign.windowType === 'monthly' ? 'Mensual' : 'Flash'}
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{campaign.title}</p>
                      </div>
                      <StatusBadge tone={campaign.isCompleted ? 'success' : 'warning'}>
                        {campaign.isCompleted ? 'Completada' : `${campaign.daysRemaining ?? 0} dias`}
                      </StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{campaign.description}</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,_#f59e0b,_#fb7185)]" style={{ width: `${campaign.progressPct || 0}%` }} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-300">
                      <span>{campaign.progressValue} / {campaign.targetValue}</span>
                      <span>{campaign.rewardLabel}</span>
                    </div>
                    {campaign.hint ? (
                      <p className="mt-3 text-sm text-orange-100">{campaign.hint}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Cuando activemos una ventana temporal, la veras aqui con su progreso y recompensa exacta.</p>
            )}
            <PaginationControls
              page={pagedCampaigns.page}
              totalPages={pagedCampaigns.totalPages}
              onChange={(page) => setSectionPage('campaigns', page)}
            />
          </Card>
        </ProgressDisclosure>
        <ProgressDisclosure title="Ideas para mejorar">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            {strategicRoutes.length > 0 ? (
              <div className="mt-3 space-y-3">
                {strategicRoutes.map((route) => (
                  <div
                    key={route.id}
                    className={`rounded-3xl border p-4 ${route.priority === 'primary'
                      ? 'border-rv-gold/35 bg-[linear-gradient(135deg,_rgba(245,158,11,0.14),_rgba(15,23,42,0.18)_55%,_rgba(34,197,94,0.08))]'
                      : 'border-white/10 bg-black/20'}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${route.priority === 'primary' ? 'text-amber-100' : 'text-slate-300'}`}>
                          {route.priority === 'primary' ? 'Ruta principal' : 'Ruta alternativa'} · {route.focus}
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{route.title}</p>
                      </div>
                      <StatusBadge tone={route.priority === 'primary' ? 'warning' : 'info'}>
                        {route.progressLabel}
                      </StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-100">{route.actionLabel}</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Impacto deportivo</p>
                    <p className="mt-1 text-sm text-slate-300">{route.sportsBenefit}</p>
                    {route.immediateRewards?.length > 0 ? (
                      <div className="mt-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-200">Ganas ahora</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {route.immediateRewards.map((reward) => (
                            <StatusBadge key={`${route.id}-${reward}`} tone="success">{reward}</StatusBadge>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {route.chainedRewards?.length > 0 ? (
                      <div className="mt-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">Cadena corta</p>
                        <div className="mt-2 grid gap-2 mobile:grid-cols-2">
                          {route.chainedRewards.map((reward) => (
                            <div key={`${route.id}-${reward}`} className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-slate-200">
                              {reward}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : recommendations.length > 0 ? (
              <div className="mt-3 grid gap-3 desktop:grid-cols-2">
                {pagedRecommendations.items.map((recommendation) => (
                  <div key={recommendation.id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">{recommendation.focus}</p>
                        <p className="mt-1 text-lg font-black text-white">{recommendation.title}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{recommendation.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Verás sugerencias cuando tengas más resultados de tus evaluaciones.</p>
            )}
            {strategicRoutes.length === 0 ? (
              <PaginationControls
                page={pagedRecommendations.page}
                totalPages={pagedRecommendations.totalPages}
                onChange={(page) => setSectionPage('recommendations', page)}
              />
            ) : null}
          </Card>
        </ProgressDisclosure>
        <ProgressDisclosure title="Próximos retos">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            {upcomingChallenges.length > 0 ? (
              <div className="mt-3 grid gap-3 desktop:grid-cols-2">
                {pagedUpcomingChallenges.items.map((challenge) => (
                  <div key={challenge.slug} className="rounded-2xl border border-cyan-300/20 bg-cyan-950/15 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-black text-white">{challenge.title}</p>
                        <p className="mt-1 text-sm text-slate-200">{challenge.description}</p>
                      </div>
                      <StatusBadge tone="info">Meta: {challenge.targetValue}</StatusBadge>
                    </div>
                    <div className="mt-3 grid gap-2 mobile:grid-cols-2">
                      <MiniInsight
                        icon={<FaFlagCheckered />}
                        label="Meta actual"
                        value={`${challenge.currentProgressValue}/${challenge.currentTargetValue}`}
                        helper="Asi vas con el objetivo de este ciclo."
                      />
                      <MiniInsight
                        icon={<FaChevronRight />}
                        label="Próximos retos"
                        value={`${challenge.targetValue}`}
                        helper={`Se abre desde ${challenge.startsOn}.`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Los próximos retos aparecerán aquí cuando estén listos.</p>
            )}
            <PaginationControls
              page={pagedUpcomingChallenges.page}
              totalPages={pagedUpcomingChallenges.totalPages}
              onChange={(page) => setSectionPage('upcomingChallenges', page)}
            />
          </Card>
        </ProgressDisclosure>
        </>
      )}

      {isProgress && progressView === 'achievements' && (
        <>
        <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
          <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
            <FaMedal className="text-rv-gold" />
            Logros obtenidos
          </h3>
          {achievements.length > 0 ? (
            <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
              {pagedEarnedAchievements.items.map((achievement) => (
                <div
                  key={`earned-${achievement.achievementSlug}`}
                  className="rounded-2xl border border-emerald-300/20 bg-emerald-950/10 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200">
                        Desbloqueado
                      </p>
                      <p className="mt-1 text-lg font-black text-white">{achievement.title}</p>
                    </div>
                    <StatusBadge tone="success">+{achievement.xpReward} puntos</StatusBadge>
                  </div>
                  <p className="mt-2 text-sm text-slate-200">{achievement.description}</p>
                  <p className="mt-3 text-xs font-semibold text-emerald-100">
                    Ganado el {formatDate(achievement.earnedAt)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-300">Aun no has desbloqueado logros. Aqui veras tu historial completo cuando empieces a ganarlos.</p>
          )}
          <PaginationControls
            page={pagedEarnedAchievements.page}
            totalPages={pagedEarnedAchievements.totalPages}
            onChange={(page) => setSectionPage('earnedAchievements', page)}
          />
        </Card>
        <ProgressDisclosure title="Logros por desbloquear">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            {lockedAchievements.length > 0 ? (
              <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
                {pagedLockedAchievements.items.map((achievement) => (
                  <div
                    key={achievement.achievementSlug}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
                          Bloqueado
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{achievement.title}</p>
                      </div>
                      <StatusBadge tone="warning">+{achievement.xpReward} puntos</StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{achievement.description}</p>
                    <p className="mt-3 text-xs font-semibold text-slate-300">{achievement.hint}</p>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
                        <span>Progreso</span>
                        <span>{achievement.progressValue}/{achievement.targetValue}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-slate-300 to-rv-gold transition-all duration-500"
                          style={{ width: `${Math.max(8, achievement.progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Ya desbloqueaste todos los logros disponibles por ahora.</p>
            )}
            <PaginationControls
              page={pagedLockedAchievements.page}
              totalPages={pagedLockedAchievements.totalPages}
              onChange={(page) => setSectionPage('lockedAchievements', page)}
            />
          </Card>
        </ProgressDisclosure>
        <ProgressDisclosure title="Pistas y secretos">
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
              <FaTrophy className="text-rv-gold" />
              Descubrimientos sorpresa
            </h3>
            {discoveredHiddenRewards.length > 0 ? (
              <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
                {pagedDiscoveredHiddenRewards.items.map((reward) => (
                  <div key={reward.slug} className="rounded-2xl border border-cyan-300/20 bg-cyan-950/10 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200">Descubierto</p>
                        <p className="mt-1 text-lg font-black text-white">{reward.title}</p>
                      </div>
                      <StatusBadge tone="success">{reward.rewardLabel}</StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{reward.description}</p>
                    <p className="mt-3 text-xs font-semibold text-cyan-100">Descubierto el {formatDate(reward.discoveredAt)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Aun no has descubierto recompensas sorpresa persistidas.</p>
            )}
            <PaginationControls
              page={pagedDiscoveredHiddenRewards.page}
              totalPages={pagedDiscoveredHiddenRewards.totalPages}
              onChange={(page) => setSectionPage('discoveredHiddenRewards', page)}
            />
          </Card>
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
              <FaRunning className="text-rv-gold" />
              Retos sorpresa
            </h3>
            {surpriseChains.length > 0 ? (
              <div className="mt-3 grid gap-3 desktop:grid-cols-2">
                {pagedSurpriseChains.items.map((chain) => (
                  <div key={chain.id} className="rounded-2xl border border-violet-300/20 bg-[linear-gradient(135deg,_rgba(139,92,246,0.12),_rgba(15,23,42,0.2)_55%,_rgba(34,211,238,0.08))] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet-200">
                          {chain.status === 'revealed' ? 'Revelada' : chain.status === 'active' ? 'Activa' : 'Calentando'}
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{chain.title}</p>
                      </div>
                      <StatusBadge tone={chain.status === 'revealed' ? 'success' : 'info'}>
                        {chain.progressLabel}
                      </StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{chain.teaser}</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Paso actual</p>
                    <p className="mt-1 text-sm text-slate-100">{chain.currentStep}</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">Siguiente giro</p>
                    <p className="mt-1 text-sm text-cyan-100">{chain.nextStep}</p>
                    <div className="mt-3 inline-flex rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs font-semibold text-slate-200">
                      {chain.rewardPreview}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Todavia no hay cadenas sorpresa activas sobre tus descubrimientos actuales.</p>
            )}
            <PaginationControls
              page={pagedSurpriseChains.page}
              totalPages={pagedSurpriseChains.totalPages}
              onChange={(page) => setSectionPage('surpriseChains', page)}
            />
          </Card>
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
              <FaStar className="text-rv-gold" />
              Pistas guardadas
            </h3>
            {hiddenRewardHints.length > 0 ? (
              <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
                {pagedHiddenRewardHints.items.map((reward) => (
                  <div key={reward.slug} className="rounded-2xl border border-dashed border-sky-300/30 bg-sky-500/5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-200">Pista sorpresa</p>
                        <p className="mt-1 text-lg font-black text-white">???</p>
                      </div>
                      <StatusBadge tone="warning">{reward.rewardLabel}</StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{reward.teaser}</p>
                    <p className="mt-3 text-xs font-semibold text-sky-100">{reward.hint}</p>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
                        <span>Progreso oculto</span>
                        <span>{reward.progressValue}/{reward.targetValue}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500 transition-all duration-500"
                          style={{ width: `${Math.max(8, reward.progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">No hay pistas ocultas adicionales activas en este momento.</p>
            )}
            <PaginationControls
              page={pagedHiddenRewardHints.page}
              totalPages={pagedHiddenRewardHints.totalPages}
              onChange={(page) => setSectionPage('hiddenRewardHints', page)}
            />
          </Card>
          <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
            <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
              <FaStar className="text-rv-gold" />
              Logros secretos
            </h3>
            {secretAchievements.length > 0 ? (
              <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
                {pagedSecretAchievements.items.map((achievement) => (
                  <div
                    key={achievement.achievementSlug}
                    className="rounded-2xl border border-dashed border-fuchsia-300/30 bg-fuchsia-500/5 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-fuchsia-200">
                          Logro secreto
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{achievement.title}</p>
                      </div>
                      <StatusBadge tone="warning">+{achievement.xpReward} puntos</StatusBadge>
                    </div>
                    <p className="mt-2 text-sm text-slate-200">{achievement.description}</p>
                    <p className="mt-3 text-xs font-semibold text-fuchsia-100">{achievement.hint}</p>
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-300">
                        <span>Pista de avance</span>
                        <span>{achievement.progressValue}/{achievement.targetValue}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-violet-500 transition-all duration-500"
                          style={{ width: `${Math.max(8, achievement.progressPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Aun no aparece ningun logro secreto por descubrir.</p>
            )}
            <PaginationControls
              page={pagedSecretAchievements.page}
              totalPages={pagedSecretAchievements.totalPages}
              onChange={(page) => setSectionPage('secretAchievements', page)}
            />
          </Card>
        </ProgressDisclosure>
        {stageHistory.length > 0 && (
          <ProgressDisclosure title="Mis etapas">
            <div className="grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
              {stageHistory.slice(0, 6).map((entry) => (
                <div key={`${entry.stageSlug}-${entry.awardedAt}`} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                  <p className="text-sm font-black text-white">{entry.stageName || entry.stageSlug}</p>
                  <p className="mt-1 text-xs text-slate-300">{entry.awardedReason}</p>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    {formatDate(entry.awardedAt)}
                  </p>
                </div>
              ))}
            </div>
          </ProgressDisclosure>
        )}
        </>
      )}

      {isProgress && progressView === 'competition' ? (
      <Card className="mt-4 border-white/15 bg-black/25" padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 text-base font-extrabold text-white mobile:text-lg">
            <FaTrophy className="text-rv-gold" />
            Clasificación de tu categoría
          </h3>
          {rankingPosition ? (
            <StatusBadge tone="info">Tu puesto: #{rankingPosition}</StatusBadge>
          ) : null}
        </div>

        {leaderboards.length > 0 ? (
          <>
            <div className="mt-3 grid gap-3 tablet:grid-cols-2">
              <label className="min-w-0 space-y-1">
                <span className="text-sm font-semibold text-white">Tipo de clasificación</span>
                <select
                  value={selectedCompetitionFilter}
                  onChange={(event) => {
                    setSelectedCompetitionFilter(event.target.value);
                    setShowFullLeaderboard(false);
                  }}
                  className="w-full rounded-lg border border-white/20 bg-slate-950 px-3 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold"
                >
                  {COMPETITION_FILTERS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              {filteredLeaderboards.length > 0 && (
                <label className="min-w-0 space-y-1">
                  <span className="text-sm font-semibold text-white">Tabla</span>
                  <select
                    value={activeLeaderboard?.type}
                    onChange={(event) => {
                      setSelectedLeaderboardType(event.target.value);
                      setShowFullLeaderboard(false);
                    }}
                    className="w-full rounded-lg border border-white/20 bg-slate-950 px-3 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold"
                  >
                    {filteredLeaderboards.map((board) => (
                      <option key={board.type} value={board.type}>{formatPointsText(board.title)}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {filteredLeaderboards.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-5 text-sm text-slate-300">
                Todavía no hay una tabla para esta categoría.
              </div>
            ) : null}

            {activeLeaderboard ? (
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black text-white">{formatPointsText(activeLeaderboard?.title)}</p>
                  <p className="mt-1 max-w-2xl text-sm text-slate-300">{formatPointsText(activeLeaderboard?.description)}</p>
                </div>
                <div className="rounded-2xl border border-rv-gold/25 bg-rv-gold/10 px-3 py-2 text-right">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-100">Participantes</p>
                  <p className="mt-1 text-xl font-black text-white">{activeLeaderboard?.totalParticipants || 0}</p>
                </div>
              </div>
            </div>
            ) : null}

            {featuredLeaderboardRows.length > 0 ? (
            <div className="mt-3 grid gap-3 mobile:grid-cols-2 desktop:grid-cols-3">
              {featuredLeaderboardRows.map((entry) => (
              <div
                key={`${activeLeaderboard?.type}-${entry.studentId}-${entry.rankPosition}`}
                className={`rounded-2xl border p-4 transition-transform duration-200 hover:-translate-y-0.5 ${getLeaderboardCardTone(entry.rankPosition, entry.isCurrentStudent)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <IdentityPortrait
                      imageUrl={entry.profileImageUrl || entry.avatarUrl}
                      displayName={entry.publicAlias}
                      equipment={entry.cosmeticEquipment}
                      equippedItems={entry.equippedCosmeticItems}
                      size="sm"
                      showBadgeLabel
                    />
                    <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
                      {getPlacementLabel(entry.rankPosition)}
                    </p>
                    <p className="mt-1 text-lg font-black text-white">{entry.publicAlias}</p>
                    {entry.equippedTitle?.name ? (
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-rv-gold">
                        {entry.equippedTitle.name}
                      </p>
                    ) : null}
                    {entry.avatarModelName ? (
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
                        {entry.avatarModelName}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-slate-300">
                      {buildCompetitiveChaseText({
                        entry,
                        leader: leaderboardLeader,
                        rival: rivalEntry,
                        currentStudentEntry: currentStudentLeaderboardEntry,
                        unit: formatPointsText(entry.unit),
                      })}
                    </p>
                  </div>
                  </div>
                  {entry.isCurrentStudent ? <StatusBadge tone="success">Tu</StatusBadge> : null}
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-300">Nivel</p>
                    <p className="text-2xl font-black text-white">{entry.currentLevel}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-300">{entry.scoreLabel}</p>
                    <p className="text-xl font-black text-rv-gold">
                      {entry.score} {formatPointsText(entry.unit)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            </div>
            ) : null}

            {activeLeaderboard && (
              <ProgressDisclosure title="Quién va delante">
              <div className="mt-3 grid gap-3 desktop:grid-cols-2">
                <div className="rounded-3xl border border-rv-gold/30 bg-[linear-gradient(135deg,_rgba(245,158,11,0.14),_rgba(15,23,42,0.3)_58%,_rgba(249,115,22,0.14))] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-100">Líder actual</p>
                  {leaderboardLeader ? (
                    <div className="mt-3 flex items-start gap-3">
                      <IdentityPortrait
                        imageUrl={leaderboardLeader.profileImageUrl || leaderboardLeader.avatarUrl}
                        displayName={leaderboardLeader.publicAlias}
                        equipment={leaderboardLeader.cosmeticEquipment}
                        equippedItems={leaderboardLeader.equippedCosmeticItems}
                        size="md"
                        showBadgeLabel
                      />
                      <div className="min-w-0">
                        <p className="text-xl font-black text-white">{leaderboardLeader.publicAlias}</p>
                        {leaderboardLeader.equippedTitle?.name ? (
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-rv-gold">
                            {leaderboardLeader.equippedTitle.name}
                          </p>
                        ) : null}
                        <p className="mt-2 text-sm text-slate-200">
                          Marca a superar: <span className="font-black text-rv-gold">{leaderboardLeader.score} {formatPointsText(leaderboardLeader.unit)}</span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-300">Aún no hay un líder en esta tabla.</p>
                  )}
                </div>

                <div className="rounded-3xl border border-cyan-300/25 bg-[linear-gradient(135deg,_rgba(34,211,238,0.14),_rgba(15,23,42,0.34)_58%,_rgba(14,165,233,0.1))] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100">Puesto que sigue</p>
                  {rivalEntry ? (
                    <div className="mt-3 flex items-start gap-3">
                      <IdentityPortrait
                        imageUrl={rivalEntry.profileImageUrl || rivalEntry.avatarUrl}
                        displayName={rivalEntry.publicAlias}
                        equipment={rivalEntry.cosmeticEquipment}
                        equippedItems={rivalEntry.equippedCosmeticItems}
                        size="md"
                        showBadgeLabel
                      />
                      <div className="min-w-0">
                        <p className="text-xl font-black text-white">{rivalEntry.publicAlias}</p>
                        {rivalEntry.equippedTitle?.name ? (
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-rv-gold">
                            {rivalEntry.equippedTitle.name}
                          </p>
                        ) : null}
                        <p className="mt-2 text-sm text-slate-200">
                          {currentStudentLeaderboardEntry && rivalEntry.studentId !== currentStudentLeaderboardEntry.studentId
                            ? <>Te faltan <span className="font-black text-cyan-200">{rivalGap} {formatPointsText(activeLeaderboard?.unit)}</span> para alcanzarlo.</>
                            : 'Sigue sumando y aquí verás quién va justo por delante de ti.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-300">Cuando haya más participantes, verás a quién puedes alcanzar.</p>
                  )}
                </div>
              </div>
              </ProgressDisclosure>
            )}

            {activeLeaderboardRows.length > 3 ? (
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" size="sm" onClick={() => setShowFullLeaderboard((current) => !current)}>
                  {showFullLeaderboard ? 'Ocultar tabla completa' : 'Ver tabla completa'}
                </Button>
              </div>
            ) : null}

            {showFullLeaderboard ? (
            <div className="mt-4 grid gap-3">
              {pagedExpandedLeaderboardRows.items.map((entry) => (
                <div
                  key={`full-${activeLeaderboard?.type}-${entry.studentId}-${entry.rankPosition}`}
                  className={`rounded-2xl border p-4 transition-transform duration-200 hover:-translate-y-0.5 ${getLeaderboardCardTone(entry.rankPosition, entry.isCurrentStudent)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-3">
                      <IdentityPortrait
                        imageUrl={entry.profileImageUrl || entry.avatarUrl}
                        displayName={entry.publicAlias}
                        equipment={entry.cosmeticEquipment}
                        equippedItems={entry.equippedCosmeticItems}
                        size="sm"
                        showBadgeLabel
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
                          {getPlacementLabel(entry.rankPosition)}
                        </p>
                        <p className="mt-1 text-lg font-black text-white">{entry.publicAlias}</p>
                        {entry.equippedTitle?.name ? (
                          <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-rv-gold">
                            {entry.equippedTitle.name}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs text-slate-300">
                          {buildCompetitiveChaseText({
                            entry,
                            leader: leaderboardLeader,
                            rival: rivalEntry,
                            currentStudentEntry: currentStudentLeaderboardEntry,
                            unit: formatPointsText(entry.unit),
                          })}
                        </p>
                      </div>
                    </div>
                    {entry.isCurrentStudent ? <StatusBadge tone="success">Tu</StatusBadge> : null}
                  </div>
                </div>
              ))}
              <PaginationControls
                page={pagedExpandedLeaderboardRows.page}
                totalPages={pagedExpandedLeaderboardRows.totalPages}
                onChange={(page) => setSectionPage('leaderboard', page)}
              />
            </div>
            ) : null}
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-300">Aun no hay suficientes datos para mostrar la tabla de tu categoría.</p>
        )}
      </Card>
      ) : null}
    </Card>
  );
};

const MiniInsight = ({ icon, label, value, helper }) => (
  <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
    <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-300">
      <span className="text-rv-gold">{icon}</span>
      {label}
    </p>
    <p className="mt-2 text-xl font-black text-white">{value}</p>
    <p className="mt-1 text-sm text-slate-400">{helper}</p>
  </div>
);

MiniInsight.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  helper: PropTypes.string.isRequired,
};

StudentGamificationPanel.propTypes = {
  view: PropTypes.oneOf(['progress', 'store', 'collection']),
  relatedLink: PropTypes.node,
  gamification: PropTypes.shape({
    profile: PropTypes.shape({
      currentLevel: PropTypes.number,
      levelTitle: PropTypes.string,
      currentLevelMinXp: PropTypes.number,
      nextLevelMinXp: PropTypes.number,
      totalXp: PropTypes.number,
      xpToNextLevel: PropTypes.number,
      nextLevel: PropTypes.string,
      activeStreak: PropTypes.number,
      longestStreak: PropTypes.number,
      lastTestDate: PropTypes.string,
      progressPctToNextLevel: PropTypes.number,
      summary: PropTypes.object,
    }),
    identity: PropTypes.shape({
      nickname: PropTypes.string,
      displayName: PropTypes.string,
      realName: PropTypes.string,
      selectedTitleSlug: PropTypes.string,
      avatarStyle: PropTypes.string,
      avatarModelSlug: PropTypes.string,
      avatarModelMeta: PropTypes.object,
      avatarStyleOptions: PropTypes.array,
      avatarModelsByStyle: PropTypes.object,
      avatarModelOptions: PropTypes.shape({
        available: PropTypes.array,
        blocked: PropTypes.array,
      }),
      profileImageMode: PropTypes.string,
      profilePhotoUrl: PropTypes.string,
      profileImageUrl: PropTypes.string,
      avatarUrl: PropTypes.string,
      currentStage: PropTypes.shape({
        currentStageSlug: PropTypes.string,
        currentStageName: PropTypes.string,
        currentStageDescription: PropTypes.string,
        progressHint: PropTypes.string,
        metadata: PropTypes.object,
      }),
      stageHistory: PropTypes.array,
      equippedTitle: PropTypes.shape({
        slug: PropTypes.string,
        name: PropTypes.string,
      }),
      availableTitles: PropTypes.array,
    }),
    currency: PropTypes.shape({
      balance: PropTypes.number,
      totalEarned: PropTypes.number,
      totalSpent: PropTypes.number,
      ledger: PropTypes.array,
    }),
    cosmetics: PropTypes.shape({
      inventoryCount: PropTypes.number,
      equipment: PropTypes.object,
      equippedItems: PropTypes.object,
      items: PropTypes.array,
    }),
    achievements: PropTypes.array,
    lockedAchievements: PropTypes.array,
    secretAchievements: PropTypes.array,
    discoveredHiddenRewards: PropTypes.array,
    hiddenRewardHints: PropTypes.array,
    surpriseChains: PropTypes.array,
    challenges: PropTypes.array,
    campaigns: PropTypes.array,
    strategicRoutes: PropTypes.array,
    recommendations: PropTypes.array,
    upcomingChallenges: PropTypes.array,
    nudges: PropTypes.array,
    xpLedger: PropTypes.array,
    leaderboard: PropTypes.array,
    leaderboards: PropTypes.array,
  }),
  userId: PropTypes.string,
  onRefresh: PropTypes.func.isRequired,
  onIdentityUpdated: PropTypes.func,
  loading: PropTypes.bool,
};

export default StudentGamificationPanel;
