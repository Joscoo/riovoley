BEGIN;

SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '15s';

-- The ledger is shared with installations that still record daily XP directly.
CREATE UNIQUE INDEX rio_daily_login_once
  ON gamification.xp_ledger (student_id, source_ref)
  WHERE source_type = 'daily_login';

CREATE FUNCTION public.claim_daily_login_reward()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid := auth.uid();
  actor_role text;
  athlete_id uuid;
  reward_day date := (CURRENT_TIMESTAMP AT TIME ZONE 'America/Guayaquil')::date;
  awarded boolean;
BEGIN
  SELECT u.role INTO actor_role
  FROM core.users AS u
  WHERE u.id = actor_id AND NOT COALESCE(u.suspended, false);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuario activo requerido' USING ERRCODE = '42501';
  END IF;

  IF actor_role = 'estudiante' THEN
    athlete_id := (SELECT s.id FROM core.students AS s WHERE s.user_id = actor_id);
  END IF;

  IF athlete_id IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'skipped', true, 'xpDelta', 0,
      'rewardDate', NULL, 'studentId', NULL);
  END IF;

  -- Use the ledger even if a previous client saved the reward state without XP.
  INSERT INTO gamification.xp_ledger (student_id, source_type, source_ref, xp_delta, label, description, metadata)
  VALUES (athlete_id, 'daily_login', reward_day::text, 8, 'Ingreso diario',
    'Recompensa minima por volver hoy a la aplicacion.', jsonb_build_object('rewardDate', reward_day))
  ON CONFLICT (student_id, source_ref) WHERE source_type = 'daily_login' DO NOTHING;

  awarded := FOUND;

  INSERT INTO gamification.login_rewards AS rewards (user_id, reward_date, reward_count, updated_at)
  VALUES (actor_id, reward_day, 1, CURRENT_TIMESTAMP)
  ON CONFLICT (user_id) DO UPDATE
  SET reward_date = EXCLUDED.reward_date, reward_count = EXCLUDED.reward_count, updated_at = EXCLUDED.updated_at
  WHERE rewards.reward_date < EXCLUDED.reward_date;

  RETURN jsonb_build_object('awarded', awarded, 'xpDelta', CASE WHEN awarded THEN 8 ELSE 0 END,
    'rewardDate', reward_day, 'studentId', athlete_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_daily_login_reward() FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.claim_daily_login_reward() TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
