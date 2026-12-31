-- Ejecutar en Supabase SQL Editor después de admin-schema.sql.
-- Concede acceso al usuario existente de Cognilink.
do $$
declare
  target_user_id uuid;
begin
  select id into target_user_id
  from auth.users
  where lower(email) = lower('victoromand@gmail.com')
  limit 1;

  if target_user_id is null then
    raise exception 'No se encontró victoromand@gmail.com en Authentication > Users. Crea primero ese usuario.';
  end if;

  insert into public.admin_users (user_id)
  values (target_user_id)
  on conflict (user_id) do nothing;
end;
$$;
