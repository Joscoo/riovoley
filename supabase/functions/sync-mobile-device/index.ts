import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.50.0';
import { corsHeaders } from '../_shared/cors.ts';
import { readJsonBody } from '../_core/http/body.ts';
import { internalError, jsonResponse, methodNotAllowed, successEnvelope } from '../_core/http/response.ts';
import { AuthAdminError } from '../_core/auth-admin/domain/auth-admin-error.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
  },
});

const requireUser = async (authHeader: string) => {
  const jwt = /^Bearer\s+(.+)$/i.exec(authHeader || '')?.[1]?.trim();
  if (!jwt) {
    throw new AuthAdminError(401, 'AUTH_REQUIRED', 'Se requiere un token Bearer valido.');
  }

  const { data, error } = await adminClient.auth.getUser(jwt);
  if (error || !data.user) {
    throw new AuthAdminError(401, 'AUTH_INVALID', 'No se pudo autenticar al usuario.');
  }

  return data.user;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return methodNotAllowed();
  }

  try {
    const user = await requireUser(req.headers.get('Authorization') || '');
    const body = await readJsonBody<Record<string, unknown>>(req);
    const action = String(body?.action || '').trim();
    const deviceToken = String(body?.device_token || '').trim();
    const deviceId = typeof body?.device_id === 'string' ? body.device_id.trim() : '';

    if (!deviceToken || !['upsert', 'remove'].includes(action)) {
      return jsonResponse({
        success: false,
        code: 'INVALID_INPUT',
        message: 'action y device_token son obligatorios.',
        details: null,
        data: null,
      }, 400);
    }

    if (action === 'remove') {
      const { error } = await adminClient
        .from('mobile_device_registrations')
        .update({
          notifications_enabled: false,
          last_seen_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('device_token', deviceToken);

      if (error) {
        throw error;
      }

      return jsonResponse(successEnvelope({
        code: 'DEVICE_DEACTIVATED',
        message: 'Dispositivo desactivado correctamente.',
        data: { device_token: deviceToken },
      }));
    }

    const deviceFields = {
      platform: String(body?.platform || 'android'),
      device_token: deviceToken,
      device_id: deviceId || null,
      device_name: typeof body?.device_name === 'string' ? body.device_name : null,
      app_version: typeof body?.app_version === 'string' ? body.app_version : null,
      notifications_enabled: body?.notifications_enabled !== false,
      last_seen_at: new Date().toISOString(),
    };

    const { error: insertError } = await adminClient
      .from('mobile_device_registrations')
      .insert({ user_id: user.id, ...deviceFields });

    if (insertError) {
      if (insertError.code !== '23505') throw insertError;

      // A token conflict never authorizes replacing another active owner.
      const { data: ownDevice, error: updateError } = await adminClient
        .from('mobile_device_registrations')
        .update(deviceFields)
        .eq('user_id', user.id)
        .eq('device_token', deviceToken)
        .select('id')
        .maybeSingle();
      if (updateError) throw updateError;

      if (!ownDevice) {
        // Preserve account switching after the previous owner deactivated it.
        // The predicate is evaluated by PostgreSQL while locking the row.
        const { data: inactiveDevice, error: transferError } = await adminClient
          .from('mobile_device_registrations')
          .update({ user_id: user.id, ...deviceFields })
          .eq('device_token', deviceToken)
          .eq('notifications_enabled', false)
          .select('id')
          .maybeSingle();
        if (transferError) throw transferError;
        if (!inactiveDevice) {
          return jsonResponse({ success: false, code: 'DEVICE_OWNERSHIP_CONFLICT',
            message: 'El dispositivo ya esta activo en otra cuenta.', details: null, data: null }, 409);
        }
      }
    }

    if (deviceId) {
      const { error: rotationError } = await adminClient
        .from('mobile_device_registrations')
        .update({
          notifications_enabled: false,
        })
        .eq('user_id', user.id)
        .eq('platform', String(body?.platform || 'android'))
        .eq('device_id', deviceId)
        .neq('device_token', deviceToken);

      if (rotationError) {
        throw rotationError;
      }

      if (deviceFields.notifications_enabled) {
        // Keep activation last: concurrent rotations must not disable both targets.
        const { data: activeDevice, error: activationError } = await adminClient
          .from('mobile_device_registrations')
          .update({ notifications_enabled: true })
          .eq('user_id', user.id)
          .eq('device_token', deviceToken)
          .select('id')
          .maybeSingle();
        if (activationError) throw activationError;
        if (!activeDevice) {
          return jsonResponse({ success: false, code: 'DEVICE_OWNERSHIP_CONFLICT',
            message: 'El dispositivo ya esta activo en otra cuenta.', details: null, data: null }, 409);
        }
      }
    }

    return jsonResponse(successEnvelope({
      code: 'DEVICE_SYNCED',
      message: 'Dispositivo sincronizado correctamente.',
      data: { device_token: deviceToken, device_id: deviceId || null },
    }));
  } catch (error) {
    if (error instanceof AuthAdminError) {
      return jsonResponse({ success: false, code: error.code, message: error.message, details: error.details ?? null, data: null }, error.status);
    }
    return internalError(error);
  }
});
