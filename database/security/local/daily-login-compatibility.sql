-- LOCAL REHEARSAL ONLY. This is not a migration or a production release packet.
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='20s';
DO $guard$
BEGIN
 IF current_database() !~ '^riovoley_dailycompat_[0-9]{14}_[a-f0-9]{6}$'
    OR (SELECT shobj_description(oid,'pg_database') FROM pg_database WHERE datname=current_database())
       IS DISTINCT FROM 'RIOVOLEY daily compatibility synthetic only'
 THEN RAISE EXCEPTION 'Synthetic local clone required'; END IF;
 IF current_user <> 'postgres' THEN RAISE EXCEPTION 'Local owner required'; END IF;
END;
$guard$;

-- The only elevated operation accepts no actor, amount, date or source arguments.
-- It always resolves a live canonical role and athlete from auth.uid().
CREATE FUNCTION security.claim_daily_compat()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $body$
DECLARE actor uuid:=auth.uid(); athlete uuid; role_value text;
 today date:=(CURRENT_TIMESTAMP AT TIME ZONE 'America/Guayaquil')::date;
 inserted integer;
BEGIN
 SELECT u.role INTO role_value FROM core.users u
 WHERE u.id=actor AND NOT COALESCE(u.suspended,false);
 IF NOT FOUND THEN RAISE EXCEPTION 'Active actor required' USING ERRCODE='42501'; END IF;
 IF role_value IS DISTINCT FROM 'estudiante' THEN
  RETURN jsonb_build_object('awarded',false,'skipped',true,'xpDelta',0,'rewardDate',NULL,'studentId',NULL);
 END IF;
 SELECT s.id INTO athlete FROM core.students s WHERE s.user_id=actor;
 IF NOT FOUND THEN
  RETURN jsonb_build_object('awarded',false,'skipped',true,'xpDelta',0,'rewardDate',NULL,'studentId',NULL);
 END IF;
 -- The legacy state statement takes this same lock BEFORE any row locks.
 PERFORM pg_advisory_xact_lock(hashtextextended('riovoley-daily:'||actor::text,0));
 INSERT INTO gamification.xp_ledger(student_id,source_type,source_ref,xp_delta,label,description,metadata)
 VALUES(athlete,'daily_login',today::text,8,'Ingreso diario',
  'Recompensa minima por volver hoy a la aplicacion.',jsonb_build_object('rewardDate',today))
 ON CONFLICT(student_id,source_ref) WHERE source_type='daily_login' DO NOTHING;
 GET DIAGNOSTICS inserted=ROW_COUNT;
 INSERT INTO gamification.login_rewards AS rewards(user_id,reward_date,reward_count,updated_at)
 VALUES(actor,today,1,CURRENT_TIMESTAMP)
 ON CONFLICT(user_id) DO UPDATE
 SET reward_date=EXCLUDED.reward_date,reward_count=1,updated_at=EXCLUDED.updated_at
 WHERE rewards.reward_date<EXCLUDED.reward_date;
 RETURN jsonb_build_object('awarded',inserted=1,'xpDelta',CASE WHEN inserted=1 THEN 8 ELSE 0 END,
  'rewardDate',today,'studentId',athlete);
END;
$body$;
REVOKE ALL ON FUNCTION security.claim_daily_compat() FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION security.claim_daily_compat() TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_daily_login_reward()
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $body$ SELECT security.claim_daily_compat() $body$;
REVOKE ALL ON FUNCTION public.claim_daily_login_reward() FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.claim_daily_login_reward() TO authenticated;

-- Keep the existing permissive ownership policies and all other restrictive policies.
-- Direct state writes are bounded to today's count=1 for the active athlete itself.
DROP POLICY rio_rpc_only_insert ON gamification.login_rewards;
CREATE POLICY rio_rpc_only_insert ON gamification.login_rewards AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK(user_id=(SELECT auth.uid()) AND reward_date=(CURRENT_TIMESTAMP AT TIME ZONE 'America/Guayaquil')::date
 AND reward_count=1 AND EXISTS(SELECT 1 FROM core.users u JOIN core.students s ON s.user_id=u.id
 WHERE u.id=(SELECT auth.uid()) AND u.role='estudiante' AND NOT COALESCE(u.suspended,false)));
DROP POLICY rio_rpc_only_update ON gamification.login_rewards;
CREATE POLICY rio_rpc_only_update ON gamification.login_rewards AS RESTRICTIVE FOR UPDATE TO authenticated
USING(user_id=(SELECT auth.uid()))
WITH CHECK(user_id=(SELECT auth.uid()) AND reward_date=(CURRENT_TIMESTAMP AT TIME ZONE 'America/Guayaquil')::date
 AND reward_count=1 AND EXISTS(SELECT 1 FROM core.users u JOIN core.students s ON s.user_id=u.id
 WHERE u.id=(SELECT auth.uid()) AND u.role='estudiante' AND NOT COALESCE(u.suspended,false)));

CREATE FUNCTION security.daily_compat_state_lock()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $body$
BEGIN
 -- No JWT means the local restore/fixture operator. Never an API actor.
 IF auth.role() IS NULL THEN RETURN NULL; END IF;
 IF auth.uid() IS NULL OR NOT security.is_active_user() THEN
  RAISE EXCEPTION 'Active actor required' USING ERRCODE='42501';
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('riovoley-daily:'||auth.uid()::text,0));
 RETURN NULL;
END;
$body$;
CREATE TRIGGER rio_daily_compat_state_lock BEFORE INSERT OR UPDATE ON gamification.login_rewards
FOR EACH STATEMENT EXECUTE FUNCTION security.daily_compat_state_lock();

CREATE FUNCTION security.daily_compat_state_after()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $body$
BEGIN
 IF auth.role() IS NULL THEN RETURN NEW; END IF;
 IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
  RAISE EXCEPTION 'Own daily state required' USING ERRCODE='42501';
 END IF;
 -- Re-entry terminates: the canonical helper never updates state already set to today.
 PERFORM security.claim_daily_compat();
 RETURN NEW;
END;
$body$;
CREATE TRIGGER rio_daily_compat_state_after AFTER INSERT OR UPDATE ON gamification.login_rewards
FOR EACH ROW EXECUTE FUNCTION security.daily_compat_state_after();

CREATE FUNCTION security.daily_compat_xp_view_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $body$
DECLARE claim jsonb;
BEGIN
 IF NEW.source_type='daily_login' THEN
  IF NOT EXISTS(SELECT 1 FROM core.students s JOIN core.users u ON u.id=s.user_id
    WHERE s.id=NEW.student_id AND u.id=auth.uid() AND u.role='estudiante'
    AND NOT COALESCE(u.suspended,false)) THEN
   RAISE EXCEPTION 'Own active athlete required' USING ERRCODE='42501';
  END IF;
  claim:=security.claim_daily_compat();
  -- Return the actual stored row, including the existing id on a duplicate request.
  SELECT x.* INTO STRICT NEW FROM gamification.xp_ledger x
  WHERE x.student_id=(claim->>'studentId')::uuid AND x.source_type='daily_login'
   AND x.source_ref=claim->>'rewardDate';
 ELSE
  -- Preserve legitimate staff inserts. This branch is INVOKER and remains subject to RLS.
  INSERT INTO gamification.xp_ledger(id,student_id,source_type,source_ref,xp_delta,label,description,metadata,occurred_at,created_at)
  VALUES(COALESCE(NEW.id,gen_random_uuid()),NEW.student_id,NEW.source_type,NEW.source_ref,NEW.xp_delta,
   NEW.label,NEW.description,COALESCE(NEW.metadata,'{}'::jsonb),COALESCE(NEW.occurred_at,CURRENT_TIMESTAMP),COALESCE(NEW.created_at,CURRENT_TIMESTAMP))
  RETURNING * INTO NEW;
 END IF;
 RETURN NEW;
END;
$body$;
CREATE TRIGGER rio_daily_compat_xp_insert INSTEAD OF INSERT ON public.gamification_xp_ledger
FOR EACH ROW EXECUTE FUNCTION security.daily_compat_xp_view_insert();
REVOKE ALL ON FUNCTION security.daily_compat_state_lock(),security.daily_compat_state_after(),security.daily_compat_xp_view_insert()
FROM PUBLIC,anon,authenticated,service_role;

NOTIFY pgrst,'reload schema';
COMMIT;
