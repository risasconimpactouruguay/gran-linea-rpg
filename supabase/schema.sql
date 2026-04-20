-- ================================================================
-- GRAN LÍNEA RPG - Schema completo
-- Pegar todo este archivo en el SQL Editor de Supabase y ejecutar
-- ================================================================

-- PERSONAJES
create table characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null unique,
  name text unique not null,
  class text not null,
  level int default 1,
  xp int default 0,
  xp_next int default 100,
  gold int default 500,
  hp int default 100,
  max_hp int default 100,
  str int default 10,
  dex int default 10,
  int_stat int default 10,
  con int default 10,
  atk int default 10,
  def_stat int default 5,
  wins int default 0,
  losses int default 0,
  power int generated always as (level * 10 + atk + def_stat + str + dex) stored,
  guild_id uuid,
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);

-- MISIONES ACTIVAS
create table active_missions (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references characters on delete cascade,
  mission_id text not null,
  start_time timestamptz default now(),
  duration_seconds int not null,
  claimed boolean default false
);

-- INVENTARIO
create table inventory (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references characters on delete cascade,
  item_id text not null,
  item_data jsonb not null,
  equipped boolean default false,
  created_at timestamptz default now()
);

-- TRIPULACIONES (gremios)
create table guilds (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text,
  leader_id uuid references characters,
  level int default 1,
  members_count int default 1,
  created_at timestamptz default now()
);

alter table characters add constraint fk_guild foreign key (guild_id) references guilds on delete set null;

-- PVP BATTLES (historial)
create table pvp_battles (
  id uuid primary key default gen_random_uuid(),
  attacker_id uuid references characters,
  defender_id uuid references characters,
  winner_id uuid references characters,
  log jsonb not null,
  xp_gained int,
  gold_gained int,
  created_at timestamptz default now()
);

-- CHAT GLOBAL Y DE TRIPULACIÓN
create table messages (
  id uuid primary key default gen_random_uuid(),
  character_id uuid references characters on delete cascade,
  author_name text not null,
  channel text not null check (channel in ('global', 'guild')),
  guild_id uuid references guilds on delete cascade,
  content text not null check (length(content) <= 300),
  created_at timestamptz default now()
);

-- AMIGOS
create table friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references characters on delete cascade,
  addressee_id uuid references characters on delete cascade,
  status text check (status in ('pending', 'accepted', 'blocked')) default 'pending',
  created_at timestamptz default now(),
  unique(requester_id, addressee_id)
);

-- COMERCIO / TRADES
create table trades (
  id uuid primary key default gen_random_uuid(),
  from_character uuid references characters on delete cascade,
  to_character uuid references characters on delete cascade,
  item_inventory_id uuid references inventory on delete cascade,
  price_gold int not null,
  status text check (status in ('pending', 'accepted', 'rejected', 'cancelled')) default 'pending',
  created_at timestamptz default now()
);

-- TORNEOS
create table tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  entry_fee int default 100,
  prize_pool int default 0,
  status text check (status in ('open', 'active', 'finished')) default 'open',
  winner_id uuid references characters,
  created_at timestamptz default now()
);

create table tournament_entries (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references tournaments on delete cascade,
  character_id uuid references characters on delete cascade,
  score int default 0,
  unique(tournament_id, character_id)
);

-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================

alter table characters enable row level security;
alter table active_missions enable row level security;
alter table inventory enable row level security;
alter table guilds enable row level security;
alter table pvp_battles enable row level security;
alter table messages enable row level security;
alter table friendships enable row level security;
alter table trades enable row level security;
alter table tournaments enable row level security;
alter table tournament_entries enable row level security;

-- Characters: todos pueden leer, solo el dueño puede editar
create policy "Characters are viewable by everyone"
  on characters for select using (true);
create policy "Users can insert own character"
  on characters for insert with check (auth.uid() = user_id);
create policy "Users can update own character"
  on characters for update using (auth.uid() = user_id);

-- Missions: solo el dueño
create policy "Own missions" on active_missions for all
  using (character_id in (select id from characters where user_id = auth.uid()));

-- Inventory: solo el dueño
create policy "Own inventory" on inventory for all
  using (character_id in (select id from characters where user_id = auth.uid()));

-- Guilds: todos pueden leer, crearlas, líder puede editar
create policy "Guilds are viewable by everyone" on guilds for select using (true);
create policy "Anyone can create a guild" on guilds for insert with check (true);
create policy "Leader can update guild" on guilds for update
  using (leader_id in (select id from characters where user_id = auth.uid()));

-- Battles: todos pueden leer, solo involucrados pueden crear
create policy "Battles are viewable by everyone" on pvp_battles for select using (true);
create policy "Involved can create battles" on pvp_battles for insert
  with check (attacker_id in (select id from characters where user_id = auth.uid()));

-- Messages: lectura según canal
create policy "Global messages readable by all" on messages for select
  using (channel = 'global' or guild_id in (select guild_id from characters where user_id = auth.uid()));
create policy "Authenticated can send messages" on messages for insert
  with check (character_id in (select id from characters where user_id = auth.uid()));

-- Friendships: solo involucrados
create policy "Own friendships" on friendships for all
  using (
    requester_id in (select id from characters where user_id = auth.uid())
    or addressee_id in (select id from characters where user_id = auth.uid())
  );

-- Trades: solo involucrados
create policy "Own trades" on trades for all
  using (
    from_character in (select id from characters where user_id = auth.uid())
    or to_character in (select id from characters where user_id = auth.uid())
  );

-- Tournaments: todos pueden leer e inscribirse
create policy "Tournaments viewable" on tournaments for select using (true);
create policy "Entries viewable" on tournament_entries for select using (true);
create policy "Can enter tournament" on tournament_entries for insert
  with check (character_id in (select id from characters where user_id = auth.uid()));

-- ================================================================
-- FUNCIONES RPC (lógica de juego atómica)
-- ================================================================

-- Resolver combate PvP (asíncrono - usa stats actuales del defensor)
create or replace function pvp_attack(defender_character_id uuid)
returns jsonb
language plpgsql
security definer
as $$
declare
  attacker characters%rowtype;
  defender characters%rowtype;
  a_hp int; d_hp int;
  a_dmg int; d_dmg int;
  round int := 1;
  logs jsonb := '[]'::jsonb;
  winner uuid;
  xp_gain int;
  gold_gain int;
begin
  select * into attacker from characters where user_id = auth.uid();
  select * into defender from characters where id = defender_character_id;

  if attacker.id = defender.id then
    return jsonb_build_object('error', 'No puedes atacarte a ti mismo');
  end if;

  a_hp := attacker.max_hp;
  d_hp := defender.max_hp;

  while a_hp > 0 and d_hp > 0 and round <= 30 loop
    a_dmg := greatest(1, attacker.atk - defender.def_stat + floor(random()*6)::int - 2);
    d_dmg := greatest(1, defender.atk - attacker.def_stat + floor(random()*6)::int - 2);
    d_hp := d_hp - a_dmg;
    a_hp := a_hp - d_dmg;
    logs := logs || jsonb_build_object('round', round, 'attacker_dmg', a_dmg, 'defender_dmg', d_dmg);
    round := round + 1;
  end loop;

  if d_hp <= 0 then
    winner := attacker.id;
    xp_gain := defender.level * 15;
    gold_gain := defender.level * 20;
    update characters set
      xp = xp + xp_gain,
      gold = gold + gold_gain,
      wins = wins + 1
    where id = attacker.id;
    update characters set losses = losses + 1 where id = defender.id;
  else
    winner := defender.id;
    xp_gain := 0;
    gold_gain := 0;
    update characters set losses = losses + 1 where id = attacker.id;
    update characters set wins = wins + 1 where id = defender.id;
  end if;

  insert into pvp_battles (attacker_id, defender_id, winner_id, log, xp_gained, gold_gained)
  values (attacker.id, defender.id, winner, logs, xp_gain, gold_gain);

  return jsonb_build_object(
    'winner_id', winner,
    'logs', logs,
    'xp_gained', xp_gain,
    'gold_gained', gold_gain,
    'rounds', round - 1
  );
end;
$$;

-- Subir de nivel si hay XP suficiente
create or replace function level_up_check()
returns void
language plpgsql
security definer
as $$
declare
  c characters%rowtype;
begin
  select * into c from characters where user_id = auth.uid();
  while c.xp >= c.xp_next loop
    update characters set
      xp = xp - xp_next,
      level = level + 1,
      xp_next = floor(xp_next * 1.4)::int,
      max_hp = max_hp + 15,
      hp = max_hp + 15,
      atk = atk + 3,
      def_stat = def_stat + 2,
      str = str + 2,
      dex = dex + 2
    where id = c.id;
    select * into c from characters where id = c.id;
  end loop;
end;
$$;

-- Trigger para mantener members_count sincronizado
create or replace function update_guild_members_count()
returns trigger
language plpgsql
as $$
begin
  if (TG_OP = 'UPDATE' and OLD.guild_id is distinct from NEW.guild_id) or TG_OP = 'INSERT' or TG_OP = 'DELETE' then
    if TG_OP = 'UPDATE' and OLD.guild_id is not null then
      update guilds set members_count = greatest(0, members_count - 1) where id = OLD.guild_id;
    end if;
    if TG_OP = 'UPDATE' and NEW.guild_id is not null then
      update guilds set members_count = members_count + 1 where id = NEW.guild_id;
    end if;
    if TG_OP = 'DELETE' and OLD.guild_id is not null then
      update guilds set members_count = greatest(0, members_count - 1) where id = OLD.guild_id;
    end if;
  end if;
  return NEW;
end;
$$;

create trigger characters_guild_count
  after insert or update of guild_id or delete on characters
  for each row execute function update_guild_members_count();

-- ================================================================
-- REALTIME (suscripciones para chat y notificaciones)
-- ================================================================

alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table trades;
alter publication supabase_realtime add table friendships;
alter publication supabase_realtime add table pvp_battles;

-- ================================================================
-- DATOS INICIALES
-- ================================================================

-- Un torneo semanal de ejemplo
insert into tournaments (name, description, start_time, end_time, entry_fee, prize_pool, status)
values (
  'Torneo Semanal - Pirata de la Semana',
  'Compite contra otros piratas. El que acumule más victorias gana el premio.',
  now(),
  now() + interval '7 days',
  100,
  5000,
  'open'
);
