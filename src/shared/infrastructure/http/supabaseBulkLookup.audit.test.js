jest.mock('../../../config/supabase', () => ({ supabase: { from: jest.fn() } }));
jest.mock('../../../features/user-provisioning', () => ({ userProvisioningService: {} }));
global.TextEncoder = require('util').TextEncoder;

const { supabase } = require('../../../config/supabase');
const { SupabaseUserManagementRepository } = require('../../../features/user-management/infrastructure/repositories/supabaseUserManagementRepository');
const { SupabaseAdminDashboardRepository } = require('../../../features/admin-dashboard/infrastructure/repositories/supabaseAdminDashboardRepository');
const { SupabaseNotificationsRepository } = require('../../../features/notifications/infrastructure/repositories/supabaseNotificationsRepository');

const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const users = Array.from({ length: 224 }, (_, i) => ({ id: uuid(i + 1), nombre: `Atleta${i}`, apellido: `Apellido${String(i).padStart(3, '0')}`, suspended: false }));
const students = users.map((u, i) => ({ id: uuid(i + 1000), user_id: u.id, users: { nombre: u.nombre, apellido: u.apellido } }));
const inbox = students.map((row) => ({ user_id: uuid(9999), notification_key: `pago-${row.id}`, read_at: null }));
const allInbox = [...inbox, { ...inbox[0], user_id: uuid(9998) }];

// Characterizes the observed gateway's 8192-byte request-target boundary, not a repository mock.
// The real repositories must preserve all returned rows while respecting that transport contract.
function gatewayFixture({ failOnRequest, inboxRows = allInbox } = {}) {
  const requests = [];
  supabase.from.mockImplementation((table) => {
    let ids, selection = '*', column = 'id';
    const filters = [];
    const q = {
      select: (value) => { selection = value; return q; },
      in: (key, values) => { column = key; ids = values; return q; },
      order: () => q, eq: (key, value) => { filters.push([key, value]); return q; }, or: () => q,
      then: (resolve) => {
        const params = new URLSearchParams({ select: selection });
        if (ids) params.set(column, `in.(${ids.join(',')})`);
        filters.forEach(([key, value]) => params.set(key, `eq.${value}`));
        const target = `/rest/v1/${table}?${params}`;
        requests.push(target);
        const data = table === 'users' ? users : table === 'students' ? students : inboxRows;
        if (requests.length === failOnRequest) return Promise.resolve(resolve({ data: null, error: { message: 'Batch permission denied' } }));
        return Promise.resolve(resolve(target.length > 8192
          ? { data: null, error: { message: 'URI Too Long', status: 414 } }
          : { data: data.filter((row) => (!ids || ids.includes(row[column])) && filters.every(([key, value]) => row[key] === value)), error: null }));
      },
    };
    return q;
  });
  return requests;
}

beforeEach(() => jest.clearAllMocks());

test('224 athlete profiles retain every joined name without an oversized users query', async () => {
  const requests = gatewayFixture();
  const rows = await new SupabaseUserManagementRepository().listAthletes();
  expect(rows).toHaveLength(224);
  expect(rows.every((row) => row.nombre && row.apellido)).toBe(true);
  expect(new Set(rows.map((row) => row.user_id)).size).toBe(224);
  expect(requests.every((url) => url.length <= 8192)).toBe(true);
});

test('224 notification recipients retain every student without an oversized URL', async () => {
  const requests = gatewayFixture();
  const rows = await new SupabaseNotificationsRepository().listStudentsByIds(students.map((row) => row.id));
  expect(rows.map((row) => row.id).sort()).toEqual(students.map((row) => row.id).sort());
  expect(requests.every((url) => url.length <= 8192)).toBe(true);
});

test('activity student lookup handles a large selection and duplicate ids without losing rows', async () => {
  const requests = gatewayFixture();
  const ids = students.map((row) => row.id);
  const rows = await new SupabaseAdminDashboardRepository().listStudentsByIdsForActivity([...ids, ids[0]]);
  expect(rows.map((row) => row.id).sort()).toEqual(ids.sort());
  expect(requests.every((url) => url.length <= 8192)).toBe(true);
});

test('a large inbox lookup preserves the user filter in every batch', async () => {
  const requests = gatewayFixture();
  const rows = await new SupabaseNotificationsRepository().listNotificationInboxState(uuid(9999), inbox.map((row) => row.notification_key));
  expect(rows).toEqual(inbox);
  expect(rows.every((row) => row.user_id === uuid(9999))).toBe(true);
  expect(requests.every((url) => url.length <= 8192)).toBe(true);
});

test('a later failed batch does not return a partial notification recipient list', async () => {
  gatewayFixture({ failOnRequest: 2 });
  await expect(new SupabaseNotificationsRepository().listStudentsByIds(students.map((row) => row.id)))
    .rejects.toThrow('Batch permission denied');
});

test('long gamification notification keys remain within the gateway limit', async () => {
  const rows = students.map((student) => ({ user_id: uuid(9999), notification_key: `gamification-${student.id}-${'achievement-'.repeat(8)}` }));
  const requests = gatewayFixture({ inboxRows: rows });
  const result = await new SupabaseNotificationsRepository().listNotificationInboxState(uuid(9999), rows.map((row) => row.notification_key));
  expect(result).toEqual(rows);
  expect(requests.every((url) => url.length <= 8192)).toBe(true);
});
