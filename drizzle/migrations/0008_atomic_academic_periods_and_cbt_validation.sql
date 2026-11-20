CREATE UNIQUE INDEX one_current_session_per_school ON public.academic_sessions(school_id) WHERE is_current;
CREATE UNIQUE INDEX one_current_term_per_school ON public.terms(school_id) WHERE is_current;
CREATE OR REPLACE FUNCTION public.save_academic_period(_kind text, _id uuid, _data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_school uuid; v_id uuid; v_session uuid; v_current boolean;
BEGIN
 v_school := public.get_user_school_id(auth.uid());
 IF v_school IS NULL OR NOT public.is_school_admin(auth.uid(),v_school) THEN RAISE EXCEPTION 'School admin access required'; END IF;
 IF _kind NOT IN ('session','term') THEN RAISE EXCEPTION 'Invalid academic period'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(v_school::text,0));
 IF (_data->>'end_date')::date <= (_data->>'start_date')::date THEN RAISE EXCEPTION 'End date must be after the start date'; END IF;
 v_current := COALESCE((_data->>'is_current')::boolean,false);
 IF _kind='session' THEN
  IF _id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.academic_sessions WHERE id=_id AND school_id=v_school) THEN RAISE EXCEPTION 'Session not found in your school'; END IF;
  v_id:=COALESCE(_id,gen_random_uuid());
  IF v_current THEN
   UPDATE public.terms SET is_current=false WHERE school_id=v_school AND session_id<>v_id AND is_current;
   UPDATE public.academic_sessions SET is_current=false WHERE school_id=v_school AND id<>v_id AND is_current;
  ELSE
   UPDATE public.terms SET is_current=false WHERE school_id=v_school AND session_id=v_id AND is_current;
  END IF;
  INSERT INTO public.academic_sessions(id,school_id,name,start_date,end_date,is_current) VALUES(v_id,v_school,_data->>'name',(_data->>'start_date')::date,(_data->>'end_date')::date,v_current)
  ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,is_current=EXCLUDED.is_current;
 ELSE
  v_session:=(_data->>'session_id')::uuid;
  IF NOT EXISTS(SELECT 1 FROM public.academic_sessions WHERE id=v_session AND school_id=v_school) THEN RAISE EXCEPTION 'Session not found in your school'; END IF;
  IF _id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.terms WHERE id=_id AND school_id=v_school) THEN RAISE EXCEPTION 'Term not found in your school'; END IF;
  v_id:=COALESCE(_id,gen_random_uuid());
  IF v_current THEN
   UPDATE public.terms SET is_current=false WHERE school_id=v_school AND id<>v_id AND is_current;
   UPDATE public.academic_sessions SET is_current=false WHERE school_id=v_school AND id<>v_session AND is_current;
   UPDATE public.academic_sessions SET is_current=true WHERE id=v_session AND school_id=v_school;
  END IF;
  INSERT INTO public.terms(id,school_id,session_id,name,term_type,start_date,end_date,is_current,result_entry_deadline)
  VALUES(v_id,v_school,v_session,_data->>'name',(_data->>'term_type')::public.term_type,(_data->>'start_date')::date,(_data->>'end_date')::date,v_current,NULLIF(_data->>'result_entry_deadline','')::timestamptz)
  ON CONFLICT(id) DO UPDATE SET session_id=EXCLUDED.session_id,name=EXCLUDED.name,term_type=EXCLUDED.term_type,start_date=EXCLUDED.start_date,end_date=EXCLUDED.end_date,is_current=EXCLUDED.is_current,result_entry_deadline=EXCLUDED.result_entry_deadline;
 END IF;
 RETURN v_id;
END $$;
REVOKE ALL ON FUNCTION public.save_academic_period(text,uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_academic_period(text,uuid,jsonb) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.validate_score_destination(_student_id uuid,_term_id uuid,_class_arm_id uuid,_subject_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_school uuid;
BEGIN
 SELECT school_id INTO v_school FROM public.students WHERE id=_student_id;
 IF v_school IS NULL OR NOT EXISTS(SELECT 1 FROM public.terms WHERE id=_term_id AND school_id=v_school)
 OR NOT EXISTS(SELECT 1 FROM public.class_arms WHERE id=_class_arm_id AND school_id=v_school)
 OR NOT EXISTS(SELECT 1 FROM public.subjects WHERE id=_subject_id AND school_id=v_school) THEN RAISE EXCEPTION 'Score destination must belong to the student school'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.students WHERE id=_student_id AND current_class_arm_id=_class_arm_id)
 AND NOT EXISTS(SELECT 1 FROM public.results WHERE student_id=_student_id AND term_id=_term_id AND class_arm_id=_class_arm_id AND school_id=v_school) THEN RAISE EXCEPTION 'Student does not belong to this class for this term'; END IF;
 IF EXISTS(SELECT 1 FROM public.results WHERE student_id=_student_id AND term_id=_term_id AND (school_id<>v_school OR class_arm_id<>_class_arm_id)) THEN RAISE EXCEPTION 'Existing result belongs to a different school or class'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.validate_score_destination(uuid,uuid,uuid,uuid) FROM PUBLIC,anon,authenticated;
DO $$ DECLARE fn text; BEGIN
 SELECT pg_get_functiondef('public.sync_cbt_score(uuid,uuid,uuid,uuid,text,numeric)'::regprocedure) INTO fn;
 fn:=replace(fn,'  v_max :=','  PERFORM public.validate_score_destination(_student_id,_term_id,_class_arm_id,_subject_id);'||chr(10)||'  v_max :=');
 EXECUTE fn;
 SELECT pg_get_functiondef('public.save_result_component(uuid,uuid,uuid,uuid,numeric,numeric,numeric,numeric,numeric)'::regprocedure) INTO fn;
 fn:=replace(fn,'  INSERT INTO public.results','  PERFORM public.validate_score_destination(_student_id,_term_id,_class_arm_id,_subject_id);'||chr(10)||'  INSERT INTO public.results');
 EXECUTE fn;
END $$;
CREATE OR REPLACE FUNCTION public.sync_cbt_attempt(_attempt_id uuid) RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.cbt_attempts; e public.cbt_exams; v_pct numeric;
BEGIN
 SELECT * INTO a FROM public.cbt_attempts WHERE id=_attempt_id;
 IF NOT FOUND OR a.status<>'completed' THEN RAISE EXCEPTION 'Completed CBT attempt required'; END IF;
 SELECT * INTO e FROM public.cbt_exams WHERE id=a.exam_id;
 IF NOT FOUND OR e.status<>'published' OR a.school_id IS DISTINCT FROM e.school_id THEN RAISE EXCEPTION 'Published same-school exam required'; END IF;
 IF NOT public.is_school_admin(auth.uid(),e.school_id) AND NOT public.has_role(auth.uid(),'super_admin') THEN RAISE EXCEPTION 'School admin access required'; END IF;
 IF a.total_marks IS NULL OR a.total_marks<=0 OR a.score IS NULL OR a.score<0 OR a.score>a.total_marks THEN RAISE EXCEPTION 'Invalid CBT score or total marks'; END IF;
 v_pct:=a.score::numeric*100/a.total_marks;
 RETURN public.sync_cbt_score(a.student_id,e.term_id,e.class_arm_id,e.subject_id,e.exam_type,v_pct);
END $$;
REVOKE ALL ON FUNCTION public.sync_cbt_attempt(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.sync_cbt_attempt(uuid) TO authenticated,service_role;