-- Prepared correction. NOT APPLIED. Apply with Lovable migration tool only after backup confirmation.
-- Cloud allows auth.users foreign keys on profiles/user_roles only; operational linkage references profiles.
CREATE TABLE IF NOT EXISTS public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 nome text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE(nome) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_profile ON public.profiles;
CREATE POLICY own_profile ON public.profiles FOR SELECT TO authenticated USING(id=auth.uid());
DROP POLICY IF EXISTS update_own_name ON public.profiles;
CREATE POLICY update_own_name ON public.profiles FOR UPDATE TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());

CREATE TABLE IF NOT EXISTS public.admin_solicitacoes (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 email text NOT NULL, nome text NOT NULL,
 status text NOT NULL DEFAULT 'pendente' CHECK(status IN ('pendente','aprovado','recusado')),
 solicitado_em timestamptz NOT NULL DEFAULT now(), decidido_por uuid, decidido_em timestamptz,
 CHECK ((status='pendente' AND decidido_por IS NULL AND decidido_em IS NULL) OR
        (status IN ('aprovado','recusado') AND decidido_por IS NOT NULL AND decidido_em IS NOT NULL))
);
GRANT SELECT ON public.admin_solicitacoes TO authenticated;
GRANT ALL ON public.admin_solicitacoes TO service_role;
ALTER TABLE public.admin_solicitacoes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS request_read ON public.admin_solicitacoes;
CREATE POLICY request_read ON public.admin_solicitacoes FOR SELECT TO authenticated
 USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));

ALTER TABLE public.motoristas ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES public.profiles(id);
CREATE UNIQUE INDEX IF NOT EXISTS motoristas_user_id_unique ON public.motoristas(user_id) WHERE user_id IS NOT NULL;

INSERT INTO public.profiles(id,nome)
 SELECT id,coalesce(raw_user_meta_data->>'nome','') FROM auth.users ON CONFLICT(id) DO NOTHING;
-- Only the explicitly verified account is corrected; old admin accounts are never changed.
DELETE FROM public.user_roles WHERE user_id='97cea721-eb13-4db2-9945-27039da04622' AND role='cliente'
 AND EXISTS(SELECT 1 FROM auth.users WHERE id='97cea721-eb13-4db2-9945-27039da04622'
 AND raw_user_meta_data->>'perfil'='motorista' AND raw_user_meta_data->>'nome'='Teste motorista')
 AND NOT public.has_role('97cea721-eb13-4db2-9945-27039da04622','admin');
INSERT INTO public.user_roles(user_id,role)
 SELECT id,'motorista'::public.app_role FROM auth.users
 WHERE id='97cea721-eb13-4db2-9945-27039da04622' AND raw_user_meta_data->>'perfil'='motorista'
 AND raw_user_meta_data->>'nome'='Teste motorista'
 AND NOT public.has_role(id,'admin') AND NOT public.has_role(id,'motorista');
-- Existing admin requests are imported, never approved from editable metadata.
INSERT INTO public.admin_solicitacoes(user_id,email,nome)
 SELECT u.id,u.email,coalesce(u.raw_user_meta_data->>'nome','') FROM auth.users u
 WHERE u.raw_user_meta_data->>'perfil'='admin' AND NOT public.has_role(u.id,'admin')
 ON CONFLICT(user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.handle_new_user_role() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 INSERT INTO public.profiles(id,nome) VALUES(NEW.id,left(trim(coalesce(NEW.raw_user_meta_data->>'nome','')),200));
 IF NEW.raw_user_meta_data->>'perfil'='motorista' THEN
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'motorista');
 ELSIF NEW.raw_user_meta_data->>'perfil'='admin' THEN
  INSERT INTO public.admin_solicitacoes(user_id,email,nome)
  VALUES(NEW.id,NEW.email,left(trim(coalesce(NEW.raw_user_meta_data->>'nome','')),200));
 END IF;
 RETURN NEW;
END $$;
-- Reuse on_auth_user_created_role; no second signup trigger.
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user_role() TO service_role;
REVOKE INSERT,UPDATE,DELETE ON public.user_roles FROM anon,authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;

-- Keep owner-scoped policies intact; a restrictive policy adds the real admin requirement.
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['clientes','motoristas','veiculos','servicos','orcamentos','pagamentos','manutencoes','motorista_autorizacoes'] LOOP
  EXECUTE format('DROP POLICY IF EXISTS admin_access_required ON public.%I',t);
  EXECUTE format('CREATE POLICY admin_access_required ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING(public.has_role(auth.uid(),''admin'')) WITH CHECK(public.has_role(auth.uid(),''admin''))',t);
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
 END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.solicitacoes_admin()
 RETURNS TABLE(user_id uuid,email text,nome text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN
  RAISE EXCEPTION 'Somente administradores podem consultar solicitações' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT a.user_id,a.email,a.nome FROM public.admin_solicitacoes a
 JOIN auth.users u ON u.id=a.user_id
 WHERE a.status='pendente' AND u.email_confirmed_at IS NOT NULL
 AND a.user_id<>auth.uid() AND NOT public.has_role(a.user_id,'admin') ORDER BY a.solicitado_em;
END $$;
CREATE OR REPLACE FUNCTION public.aprovar_admin(_id uuid) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR auth.uid()=_id THEN
  RAISE EXCEPTION 'Aprovação administrativa não autorizada' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.admin_solicitacoes a JOIN auth.users u ON u.id=a.user_id
 WHERE a.user_id=_id AND a.status='pendente' AND u.email_confirmed_at IS NOT NULL FOR UPDATE OF a;
 IF NOT FOUND OR public.has_role(_id,'admin') THEN
  RAISE EXCEPTION 'Solicitação inexistente, já decidida ou não elegível'; END IF;
 INSERT INTO public.user_roles(user_id,role) VALUES(_id,'admin');
 UPDATE public.admin_solicitacoes SET status='aprovado',decidido_por=auth.uid(),decidido_em=now() WHERE user_id=_id;
END $$;
CREATE OR REPLACE FUNCTION public.recusar_admin(_id uuid) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR auth.uid()=_id THEN
  RAISE EXCEPTION 'Recusa administrativa não autorizada' USING ERRCODE='42501'; END IF;
 UPDATE public.admin_solicitacoes SET status='recusado',decidido_por=auth.uid(),decidido_em=now()
 WHERE user_id=_id AND status='pendente' AND NOT public.has_role(_id,'admin');
 IF NOT FOUND THEN RAISE EXCEPTION 'Solicitação inexistente ou já decidida'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.cadastro_disponivel() RETURNS boolean
 LANGUAGE sql STABLE SET search_path=pg_catalog,public AS $$ SELECT true $$;
REVOKE EXECUTE ON FUNCTION public.cadastro_disponivel() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cadastro_disponivel() TO anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.contas_motoristas()
 RETURNS TABLE(user_id uuid,email text,nome text,motorista_id uuid)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN
  RAISE EXCEPTION 'Somente administradores podem consultar contas' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT u.id,u.email,p.nome,m.id FROM auth.users u
 JOIN public.profiles p ON p.id=u.id
 LEFT JOIN public.motoristas m ON m.user_id=u.id
 WHERE public.has_role(u.id,'motorista') AND NOT public.has_role(u.id,'admin')
 AND u.email_confirmed_at IS NOT NULL AND (m.id IS NULL OR m.owner_id=auth.uid());
END $$;
CREATE OR REPLACE FUNCTION public.guard_motorista_conta() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.user_id IS NOT DISTINCT FROM OLD.user_id THEN RETURN NEW; END IF;
 END IF;
 IF NEW.user_id IS NULL AND TG_OP='INSERT' THEN RETURN NEW; END IF;
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR NEW.owner_id<>auth.uid() THEN
  RAISE EXCEPTION 'Vinculação não autorizada' USING ERRCODE='42501'; END IF;
 IF NEW.user_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.user_id
 AND u.email_confirmed_at IS NOT NULL AND public.has_role(u.id,'motorista') AND NOT public.has_role(u.id,'admin')) THEN
  RAISE EXCEPTION 'Selecione uma conta confirmada de motorista'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS motorista_conta_guard ON public.motoristas;
CREATE TRIGGER motorista_conta_guard BEFORE INSERT OR UPDATE OF user_id ON public.motoristas
 FOR EACH ROW EXECUTE FUNCTION public.guard_motorista_conta();
REVOKE EXECUTE ON FUNCTION public.guard_motorista_conta() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.guard_motorista_conta() TO service_role;
CREATE OR REPLACE FUNCTION public.vincular_motorista(_motorista uuid,_user_id uuid) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN
  RAISE EXCEPTION 'Somente administradores podem vincular contas' USING ERRCODE='42501'; END IF;
 UPDATE public.motoristas SET user_id=_user_id WHERE id=_motorista AND owner_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Motorista não encontrado'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.meu_motorista()
 RETURNS TABLE(id uuid,nome text,telefone text,cnh text,cnh_validade date,ativo boolean)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'motorista') THEN
  RAISE EXCEPTION 'Acesso exclusivo de motorista' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT m.id,m.nome,m.telefone,m.cnh,m.cnh_validade,m.ativo FROM public.motoristas m WHERE m.user_id=auth.uid();
END $$;
CREATE OR REPLACE FUNCTION public.minhas_viagens()
 RETURNS TABLE(id uuid,origem text,destino text,data_ida timestamptz,data_volta timestamptz,
 status text,passageiros integer,veiculo_modelo text,veiculo_placa text,veiculo_cor text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'motorista') THEN
  RAISE EXCEPTION 'Acesso exclusivo de motorista' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT s.id,s.origem,s.destino,s.data_ida,s.data_volta,s.status,s.passageiros,v.modelo,v.placa,v.cor
 FROM public.servicos s JOIN public.motoristas m ON m.id=s.motorista_id AND m.owner_id=s.owner_id
 LEFT JOIN public.veiculos v ON v.id=s.veiculo_id AND v.owner_id=s.owner_id
 WHERE m.user_id=auth.uid() ORDER BY s.data_ida DESC;
END $$;
DO $$ DECLARE signature text; BEGIN
 FOREACH signature IN ARRAY ARRAY['solicitacoes_admin()','aprovar_admin(uuid)','recusar_admin(uuid)',
 'contas_motoristas()','vincular_motorista(uuid,uuid)','meu_motorista()','minhas_viagens()'] LOOP
  EXECUTE 'REVOKE EXECUTE ON FUNCTION public.'||signature||' FROM PUBLIC,anon';
  EXECUTE 'GRANT EXECUTE ON FUNCTION public.'||signature||' TO authenticated,service_role';
 END LOOP;
END $$;
-- Operational invoker functions keep RLS. Only authenticated calls may execute them.
DO $$ DECLARE f record; BEGIN
 FOR f IN SELECT p.oid::regprocedure AS signature,p.prorettype='trigger'::regtype AS is_trigger
 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public'
 AND p.proname IN ('resumo_orcamento','aceitar_orcamento','registrar_recebimento','validar_atribuicao_motorista',
 'guard_motorista_disponibilidade','guard_atribuicao_motorista','agendar_se_quitado','guard_exclusao_orcamento',
 'autorizar_motorista_indisponivel','situacao_motorista','calcular_preco_viagem','sincronizar_viagem_orcamento',
 'agendar_apos_recebimento','marcar_aceite_orcamento') LOOP
  EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC,anon',f.signature);
  IF f.is_trigger THEN EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM authenticated',f.signature);
  ELSE EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated',f.signature); END IF;
  EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',f.signature);
 END LOOP;
END $$;
NOTIFY pgrst,'reload schema';
