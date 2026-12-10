-- Esquema del CRM local. Este archivo es el canónico; preparar.mjs lo copia a cada stack.

create table public.propiedades (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,
  calle_numero text not null default '',
  localidad text not null default '',
  region text not null default '',
  pais text not null default '',
  referencia text not null default '',
  dormitorios integer not null default 0,
  banos integer not null default 0,
  garage boolean not null default false,
  piscina boolean not null default false,
  barbacoa boolean not null default false,
  alquiler_monto numeric,
  alquiler_moneda text,
  venta_monto numeric,
  venta_moneda text,
  latitud double precision,
  longitud double precision,
  constraint propiedades_tipo check (tipo in ('casa', 'departamento', 'terreno', 'otro')),
  constraint propiedades_dormitorios check (dormitorios >= 0),
  constraint propiedades_banos check (banos >= 0),
  constraint propiedades_alquiler check (
    (alquiler_monto is null and alquiler_moneda is null)
    or (alquiler_monto is not null and alquiler_moneda in ('USD', 'UYU'))
  ),
  constraint propiedades_venta check (
    (venta_monto is null and venta_moneda is null)
    or (venta_monto is not null and venta_moneda in ('USD', 'UYU'))
  ),
  constraint propiedades_punto check (
    (latitud is null and longitud is null)
    or (latitud between -90 and 90 and longitud between -180 and 180)
  )
);

create table public.personas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  notas text not null default '',
  cadencia text,
  constraint personas_nombre check (char_length(btrim(nombre)) > 0),
  constraint personas_cadencia check (cadencia is null or char_length(btrim(cadencia)) > 0)
);

create table public.vias (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id),
  tipo text not null,
  valor text not null,
  principal boolean not null default false,
  constraint vias_tipo check (tipo in ('telefono', 'email', 'otro')),
  constraint vias_valor check (char_length(btrim(valor)) > 0)
);

create unique index vias_una_principal on public.vias (persona_id) where principal;

create table public.etiquetas (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id),
  texto text not null,
  constraint etiquetas_texto check (char_length(btrim(texto)) > 0)
);

create table public.interacciones (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id),
  fecha date not null,
  nota text not null default '',
  via_id uuid references public.vias (id)
);

create table public.vinculos (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.personas (id),
  propiedad_id uuid not null references public.propiedades (id),
  rol text not null,
  constraint vinculos_rol check (rol in ('dueno', 'ocupante', 'proveedor'))
);

create index vias_persona on public.vias (persona_id);
create index etiquetas_persona on public.etiquetas (persona_id);
create index interacciones_persona on public.interacciones (persona_id);
create index vinculos_persona on public.vinculos (persona_id);
create index vinculos_propiedad on public.vinculos (propiedad_id);

create function public.vias_exigen_una_principal()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  persona uuid;
  cantidad integer;
  principales integer;
begin
  persona := coalesce(new.persona_id, old.persona_id);
  select count(*), count(*) filter (where principal)
    into cantidad, principales
  from public.vias
  where persona_id = persona;

  if cantidad > 0 and principales <> 1 then
    raise exception 'una persona con vias debe tener exactamente una principal';
  end if;

  return null;
end;
$$;

create constraint trigger vias_una_principal_presente
after insert or update or delete on public.vias
deferrable initially deferred
for each row
execute function public.vias_exigen_una_principal();

create function public.interaccion_via_de_la_misma_persona()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.via_id is not null and not exists (
    select 1
    from public.vias
    where id = new.via_id and persona_id = new.persona_id
  ) then
    raise exception 'la via no es de esta persona';
  end if;

  return new;
end;
$$;

create trigger interaccion_via_misma_persona
before insert or update on public.interacciones
for each row
execute function public.interaccion_via_de_la_misma_persona();

create function public.guardar_vias(p_persona uuid, p_vias jsonb)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  elemento jsonb;
  via_id uuid;
  filas integer;
  ids uuid[] := array[]::uuid[];
begin
  if p_vias is null or jsonb_typeof(p_vias) <> 'array' then
    raise exception 'las vias tienen que ser una lista';
  end if;

  update public.vias set principal = false where persona_id = p_persona;

  for elemento in select value from jsonb_array_elements(p_vias)
  loop
    if coalesce(elemento->>'id', '') = '' then
      insert into public.vias (persona_id, tipo, valor, principal)
      values (
        p_persona,
        elemento->>'tipo',
        elemento->>'valor',
        coalesce((elemento->>'principal')::boolean, false)
      )
      returning id into via_id;
    else
      via_id := (elemento->>'id')::uuid;
      update public.vias
      set
        tipo = elemento->>'tipo',
        valor = elemento->>'valor',
        principal = coalesce((elemento->>'principal')::boolean, false)
      where id = via_id and persona_id = p_persona;
      get diagnostics filas = row_count;
      if filas <> 1 then
        raise exception 'la via no es de esta persona';
      end if;
    end if;

    ids := array_append(ids, via_id);
  end loop;

  return to_jsonb(ids);
end;
$$;

revoke all on function public.guardar_vias(uuid, jsonb) from public, anon;
revoke all on function public.vias_exigen_una_principal() from public, anon;
revoke all on function public.interaccion_via_de_la_misma_persona() from public, anon;
grant execute on function public.guardar_vias(uuid, jsonb) to authenticated;

do $$
declare
  tabla text;
begin
  foreach tabla in array array[
    'propiedades', 'personas', 'vias', 'etiquetas', 'interacciones', 'vinculos'
  ]
  loop
    execute format('alter table public.%I enable row level security', tabla);
    execute format('revoke all on table public.%I from anon, public', tabla);
    execute format(
      'grant select, insert, update, delete on table public.%I to authenticated',
      tabla
    );
    execute format(
      'create policy operador_autenticado on public.%I for all to authenticated using (true) with check (true)',
      tabla
    );
  end loop;
end;
$$;
