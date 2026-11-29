// Local test fence; no fabricated Auth, REST or database responses.
const nativeFetch = globalThis.fetch;
const users: string[] = JSON.parse(Deno.env.get('RIO_DEVICE_USERS') || '[]');
const prefix = Deno.env.get('RIO_DEVICE_PREFIX') || '';
if (users.length !== 2 || !prefix.startsWith('rv-device-')) throw new Error('LOCAL_FIXTURE_GUARD');
const stats = { calls: [] as unknown[], blocked: [] as unknown[], probes: [] as unknown[] };
let rotationBarrier = false;
const barriers = new Map<string, { count: number; release: () => void; wait: Promise<void> }>();
const meet = async (stage: string) => {
  let barrier = barriers.get(stage);
  if (!barrier) { let release!: () => void; const wait = new Promise<void>(r => release = r); barrier = { count: 0, release, wait }; barriers.set(stage, barrier); }
  if (++barrier.count === 2) barrier.release();
  await Promise.race([barrier.wait, new Promise((_, reject) => setTimeout(() => reject(new Error('ROTATION_BARRIER_TIMEOUT')), 5000))]);
};
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
  const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
  let allowed = url.origin === 'http://127.0.0.1:55321' && method === 'GET' && url.pathname === '/auth/v1/user';
  if (url.origin === 'http://127.0.0.1:55321' && url.pathname === '/rest/v1/mobile_device_registrations') {
    const owner = url.searchParams.get('user_id');
    const token = url.searchParams.get('device_token') || '';
    const device = url.searchParams.get('device_id') || '';
    if (method === 'GET') allowed = token.startsWith('eq.' + prefix);
    if (method === 'PATCH') {
      const body = JSON.parse(String(init?.body || '{}'));
      const own = users.some(id => owner === 'eq.' + id);
      const inactiveTransfer = url.searchParams.get('notifications_enabled') === 'eq.false' && users.includes(body.user_id);
      allowed = (own || inactiveTransfer) && (token.startsWith('eq.' + prefix) || device.startsWith('eq.' + prefix));
    }
    if (method === 'POST') {
      const body = JSON.parse(String(init?.body || '{}'));
      allowed = users.includes(body.user_id) && typeof body.device_token === 'string' && body.device_token.startsWith(prefix);
    }
  }
  if (!allowed) { stats.blocked.push({ method, path: url.pathname }); throw new Error('LOCAL_DEVICE_WRITE_GUARD'); }
  const r = await nativeFetch(input, { ...init, redirect: 'error' }); stats.calls.push({ method, path: url.pathname, status: r.status });
  if (rotationBarrier && method === 'POST' && String(init?.body).includes(prefix + 'rotation-race')) await meet('inserted');
  if (rotationBarrier && method === 'PATCH' && url.searchParams.get('device_id') === 'eq.' + prefix + 'rotation-race' && (url.searchParams.get('device_token') || '').startsWith('neq.')) await meet('rotated');
  return r;
};
(globalThis as any).__deviceStart = async () => {
  const server = Deno.serve({ hostname: '127.0.0.1', port: 6164 }, async req => {
    const pathname = new URL(req.url).pathname;
    if (pathname === '/__health') return Response.json({ ready: typeof (globalThis as any).__deviceHandler === 'function' });
    if (pathname === '/__stats') return Response.json(stats);
    if (pathname === '/__rotation/start') { rotationBarrier = true; barriers.clear(); return Response.json({ enabled: true }); }
    if (pathname === '/__stop' && req.method === 'POST') { setTimeout(() => server.shutdown(), 0); return Response.json({ stopping: true }); }
    if (pathname === '/__probe/write') {
      try { await fetch('http://127.0.0.1:55321/rest/v1/users', { method: 'POST', body: '{}' }); return Response.json({ denied: false }); }
      catch (e) { return Response.json({ denied: (e as Error).message === 'LOCAL_DEVICE_WRITE_GUARD' }); }
    }
    if (pathname === '/__probe/provider') {
      for (const hostname of ['api.resend.com', 'fcm.googleapis.com']) {
        try { await nativeFetch('https://' + hostname, { redirect: 'error' }); stats.probes.push({ hostname, denied: false }); }
        catch (e) { stats.probes.push({ hostname, denied: e instanceof Deno.errors.NotCapable }); }
      }
      return Response.json(stats.probes);
    }
    if (pathname !== '/sync-mobile-device') return new Response('unknown', { status: 404 });
    return (globalThis as any).__deviceHandler(req);
  });
  await server.finished;
};
