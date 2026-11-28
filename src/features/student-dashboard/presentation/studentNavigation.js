const sections = new Set(['anuncios', 'progreso', 'perfil', 'tienda', 'mensualidad', 'asistencias', 'tests-fisicos']);
const profileViews = new Set(['foto', 'avatar', 'accesorios', 'cuenta']);
const aliases = new Map([['pagos', 'mensualidad'], ['configuracion', 'perfil']]);

export const studentPath = (section, view) => {
  if (section === 'anuncios') return '/estudiante';
  const params = new URLSearchParams({ section });
  if (section === 'perfil' && view && view !== 'foto') params.set('vista', view);
  return `/estudiante?${params}`;
};

export const getStudentDestination = (search) => {
  const params = new URLSearchParams(search);
  const requested = params.get('section');
  const section = aliases.get(requested) || requested;
  const view = requested === 'configuracion' ? 'cuenta' : params.get('vista');
  return {
    section: sections.has(section) ? section : 'anuncios',
    view: section === 'perfil' && profileViews.has(view) ? view : 'foto',
  };
};
