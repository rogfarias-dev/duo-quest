# Duo Quest: backend no Supabase

Guia para trocar o estado local de `src/` por um backend real.

> O SQL e os exemplos abaixo foram escritos a partir da leitura do código e **ainda não foram executados**. Rode primeiro em um projeto Supabase de teste.

## Índice

1. [Arquitetura de dados atual](#1-arquitetura-de-dados-atual)
2. [Schema SQL](#2-schema-sql)
3. [RLS](#3-rls-row-level-security)
4. [Regras de negócio (RPCs)](#4-regras-de-negócio-rpcs)
5. [Mapeamento arquivo por arquivo](#5-mapeamento-arquivo-por-arquivo)
6. [Variáveis de ambiente](#6-variáveis-de-ambiente)
7. [Ordem de implementação e testes](#7-ordem-de-implementação-e-testes)

---

## 1. Arquitetura de dados atual

Não há backend. O `AppProvider` junta `useMissions` e `useRewards` e expõe tudo por `useApp()`.

### O que persiste em `localStorage`

| Chave | Conteúdo | Onde | Destino |
|---|---|---|---|
| `duo-quest:profile` | `{ name, color }` | `AppProvider` | tabela `profiles` |
| `duo-quest:is-paired` | `boolean` | `AppProvider` | derivado de `couple_members` |
| `duo-quest:settings` | `AppSettings` | `AppProvider` | continua local (preferência do aparelho) |
| `duo-quest:demo-data-cleared` | `boolean` | `AppProvider` | remover |
| `duo-quest:mission-onboarding` | `{ step, missionId }` | `MissionsView` | continua local |
| `duoquest_install_dismissed_at` | timestamp em ms | `lib/pwaInstall.ts` | continua local |

### O que só existe em memória (some no reload)

- Missões e favoritos (`useMissions`, semeado com `data/mockMissions.ts`).
- Prêmios e resgates (`useRewards`, semeado com `data/mockRewards.ts`).
- `currentPlayer` (`"a"` ou `"b"`), a "perspectiva de teste" do Perfil.

### O que é simulado

- **Parceiro:** `getPlayersForProfile` inventa o jogador `b`, chamado "Parceiro(a)", com a cor oposta.
- **Convite:** `fakeInviteCode()` gera `XXX-XXX` e qualquer código com 6 caracteres "entra".
- **Notificação:** só dispara quando o próprio aparelho cria a missão como jogador `b`.

### Valores derivados (não são armazenados)

- Corações ganhos = soma de `hearts` das missões **aprovadas que a pessoa recebeu**.
- Saldo = ganhos − soma de `cost_paid` dos resgates da pessoa.
- Nível (`ProfileView`) = quantidade de missões aprovadas recebidas.

O banco mantém esse modelo: **não existe coluna de saldo**. Aprovar uma missão "soma corações" apenas mudando o status, então o saldo não tem como ficar dessincronizado.

### Modelo

```text
auth.users ─1:1─ profiles ─< couple_members >─ couples
                                                 ├─< missions ─< mission_favorites
                                                 └─< rewards  ─< redemptions
```

Decisões:

- **Login anônimo.** O app promete "Sem cadastro". Ative em *Authentication → Sign In / Providers → Allow anonymous sign-ins*. Quem usa login anônimo tem o role `authenticated`. Ao limpar o navegador a conta se perde; o item "Guardar minha conta" pode depois vincular um e-mail com `supabase.auth.updateUser({ email })`.
- **Um casal pertence a no máximo duas pessoas, para sempre.** Quem sai pode voltar pelo mesmo código; uma terceira pessoa nunca entra e, portanto, nunca lê o histórico.
- **Sair não apaga o histórico** (`left_at` é preenchido). Quem saiu perde o acesso até voltar.
- **Toda escrita em dados do casal passa por RPC.** O cliente só tem `SELECT` nessas tabelas.

---

## 2. Schema SQL

Rode os blocos das seções 2, 3 e 4, **nesta ordem**, no SQL Editor.

```sql
-- ========== ENUMS ==========
create type public.player_color as enum ('rosa', 'azul');
create type public.mission_status as enum ('aberta', 'em_revisao', 'aprovada');
create type public.redemption_status as enum ('pendente', 'entregue');

-- ========== PERFIS ==========
create table public.profiles (
  id          uuid primary key references auth.users (id),
  name        text not null check (name = btrim(name) and char_length(name) between 1 and 20),
  color       public.player_color not null default 'rosa',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ========== CASAIS ==========
create table public.couples (
  id           uuid primary key default gen_random_uuid(),
  invite_code  text not null unique
               check (invite_code ~ '^[A-HJKMNP-Z2-9]{3}-[A-HJKMNP-Z2-9]{3}$'),
  created_at   timestamptz not null default now()
);

create table public.couple_members (
  couple_id  uuid not null references public.couples (id) on delete cascade,
  user_id    uuid not null references public.profiles (id),
  joined_at  timestamptz not null default now(),
  left_at    timestamptz,
  primary key (couple_id, user_id)
);

-- Cada pessoa participa de no máximo um casal ativo.
create unique index couple_members_one_active
  on public.couple_members (user_id) where left_at is null;

-- ========== MISSÕES ==========
create table public.missions (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null references public.couples (id) on delete cascade,
  title         text not null check (char_length(btrim(title)) between 1 and 40),
  hint          text not null default 'Sem dica. Boa sorte!' check (char_length(hint) <= 70),
  hearts        smallint not null check (hearts between 1 and 3),
  status        public.mission_status not null default 'aberta',
  -- "from" é palavra reservada no SQL.
  from_user     uuid not null references public.profiles (id),
  created_at    timestamptz not null default now(),
  completed_at  timestamptz,
  approved_at   timestamptz,
  unique (id, couple_id),
  check (
    (status = 'aberta'     and completed_at is null     and approved_at is null) or
    (status = 'em_revisao' and completed_at is not null and approved_at is null) or
    (status = 'aprovada'   and completed_at is not null and approved_at is not null)
  )
);
create index missions_couple_idx on public.missions (couple_id, created_at desc);

create table public.mission_favorites (
  mission_id  uuid not null,
  couple_id   uuid not null,
  user_id     uuid not null references public.profiles (id),
  created_at  timestamptz not null default now(),
  primary key (mission_id, user_id),
  foreign key (mission_id, couple_id)
    references public.missions (id, couple_id) on delete cascade
);

-- ========== PRÊMIOS ==========
create table public.rewards (
  id          uuid primary key default gen_random_uuid(),
  couple_id   uuid not null references public.couples (id) on delete cascade,
  title       text not null check (char_length(btrim(title)) between 1 and 40),
  cost        integer not null check (cost between 5 and 100),
  -- null = o app deduz o ícone pelo título.
  icon        text check (icon in ('presente', 'cinema', 'serie', 'cafe', 'pizza',
                                   'refeicao', 'massagem', 'descanso', 'limpeza')),
  offered_by  uuid not null references public.profiles (id),
  active      boolean not null default true,   -- false = arquivado
  created_at  timestamptz not null default now(),
  unique (id, couple_id)
);
create index rewards_couple_idx on public.rewards (couple_id, created_at desc);

-- ========== RESGATES ==========
create table public.redemptions (
  id            uuid primary key default gen_random_uuid(),
  couple_id     uuid not null references public.couples (id) on delete cascade,
  reward_id     uuid not null,
  redeemed_by   uuid not null references public.profiles (id),
  cost_paid     integer not null check (cost_paid between 5 and 100),  -- congelado no resgate
  status        public.redemption_status not null default 'pendente',
  created_at    timestamptz not null default now(),
  delivered_at  timestamptz,
  foreign key (reward_id, couple_id) references public.rewards (id, couple_id),
  check ((status = 'entregue') = (delivered_at is not null))
);
create index redemptions_couple_idx on public.redemptions (couple_id, created_at desc);
create index redemptions_reward_idx on public.redemptions (reward_id);

-- ========== updated_at ==========
create function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ========== REALTIME ==========
alter publication supabase_realtime add table
  public.profiles, public.couple_members, public.missions,
  public.mission_favorites, public.rewards, public.redemptions;
```

---

## 3. RLS (Row Level Security)

As funções auxiliares ficam em um schema que a API não expõe. Elas são `security definer` para que as políticas de `couple_members` não entrem em recursão.

```sql
create schema if not exists private;
grant usage on schema private to authenticated;

-- Casal ativo de quem está logado (ou null).
create function private.my_couple_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select couple_id from public.couple_members
  where user_id = (select auth.uid()) and left_at is null
$$;

-- A pessoa é, ou já foi, membro do meu casal atual?
create function private.shares_my_couple(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.couple_members
    where couple_id = private.my_couple_id() and user_id = target
  )
$$;

alter table public.profiles          enable row level security;
alter table public.couples           enable row level security;
alter table public.couple_members    enable row level security;
alter table public.missions          enable row level security;
alter table public.mission_favorites enable row level security;
alter table public.rewards           enable row level security;
alter table public.redemptions       enable row level security;

-- Defesa extra: sem escrita direta, mesmo que alguém crie uma política por engano.
revoke all on public.profiles, public.couples, public.couple_members, public.missions,
  public.mission_favorites, public.rewards, public.redemptions from anon, authenticated;
grant select on public.profiles, public.couples, public.couple_members, public.missions,
  public.mission_favorites, public.rewards, public.redemptions to authenticated;
grant insert (id, name, color), update (name, color) on public.profiles to authenticated;

create policy "perfil: ler o meu e o do casal" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.shares_my_couple(id));

create policy "perfil: criar o meu" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy "perfil: editar o meu" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "casal: ler o meu" on public.couples
  for select to authenticated using (id = (select private.my_couple_id()));

create policy "membros: ler os do meu casal" on public.couple_members
  for select to authenticated using (couple_id = (select private.my_couple_id()));

create policy "missões: ler as do casal" on public.missions
  for select to authenticated using (couple_id = (select private.my_couple_id()));

-- Cada pessoa vê apenas os próprios favoritos.
create policy "favoritos: ler os meus" on public.mission_favorites
  for select to authenticated
  using (user_id = (select auth.uid()) and couple_id = (select private.my_couple_id()));

create policy "prêmios: ler os do casal" on public.rewards
  for select to authenticated using (couple_id = (select private.my_couple_id()));

create policy "resgates: ler os do casal" on public.redemptions
  for select to authenticated using (couple_id = (select private.my_couple_id()));
```

---

## 4. Regras de negócio (RPCs)

| Ação | Quem pode | Condição | RPC |
|---|---|---|---|
| Criar casal | qualquer pessoa com perfil | se já tem casal, devolve o mesmo código | `create_couple` |
| Entrar | qualquer pessoa com perfil | código válido, vaga livre | `join_couple` |
| Sair | membro | | `leave_couple` |
| Criar missão | membro | título 1–40, dica ≤ 70, 1–3 corações | `create_mission` |
| Marcar como feita | quem **recebeu** | `aberta` | `mark_mission_done` |
| Aprovar | quem **enviou** | `em_revisao` | `approve_mission` |
| Refazer | quem **enviou** | `em_revisao` | `redo_mission` |
| Remover missão | quem **enviou** | não `aprovada` | `remove_mission` |
| Favoritar | membro | | `toggle_favorite` |
| Criar prêmio | membro | título 1–40, custo 5–100 | `add_reward` |
| Remover prêmio | quem **ofereceu** | sem resgate pendente | `remove_reward` |
| Resgatar | quem **não** ofereceu | ativo e saldo suficiente | `redeem_reward` |
| Entregar | quem **ofereceu** | `pendente` | `deliver_redemption` |

Contra saldo negativo, `redeem_reward` usa um *advisory lock* por casal e pessoa: dois resgates simultâneos são processados um após o outro. O `for update` no prêmio impede que ele seja removido no meio do resgate.

```sql
-- ========== AUXILIAR ==========
create function private.require_couple()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare c uuid := private.my_couple_id();
begin
  if c is null then raise exception 'sem_casal'; end if;
  return c;
end $$;

-- ========== PAREAMENTO ==========
create function public.create_couple()
returns text language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_couple uuid := private.my_couple_id();
  v_code text;
  v_bytes bytea;
begin
  -- Se já tenho casal (por exemplo, recarreguei a tela), devolvo o mesmo código.
  if v_couple is not null then
    return (select invite_code from public.couples where id = v_couple);
  end if;

  loop
    v_bytes := uuid_send(gen_random_uuid());
    v_code := '';
    for i in 0..5 loop
      v_code := v_code || substr(alphabet, get_byte(v_bytes, i) % 31 + 1, 1);
    end loop;
    v_code := substr(v_code, 1, 3) || '-' || substr(v_code, 4, 3);

    insert into public.couples (invite_code) values (v_code)
    on conflict (invite_code) do nothing
    returning id into v_couple;
    exit when v_couple is not null;
  end loop;

  insert into public.couple_members (couple_id, user_id) values (v_couple, auth.uid());
  return v_code;
end $$;

create function public.join_couple(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_me uuid := auth.uid();
  v_clean text := upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  v_target uuid;
  v_current uuid := private.my_couple_id();
begin
  -- O lock na linha do casal serializa entradas simultâneas.
  select id into v_target from public.couples
  where invite_code = substr(v_clean, 1, 3) || '-' || substr(v_clean, 4)
  for update;
  if v_target is null then raise exception 'codigo_invalido'; end if;
  if v_target = v_current then return v_target; end if;

  -- Quem já foi membro pode voltar; os demais só entram se houver vaga.
  if not exists (select 1 from public.couple_members
                 where couple_id = v_target and user_id = v_me)
     and (select count(*) from public.couple_members where couple_id = v_target) >= 2
  then raise exception 'casal_cheio'; end if;

  if v_current is not null then
    -- Só abandono automaticamente um casal que nunca teve outra pessoa.
    if (select count(*) from public.couple_members where couple_id = v_current) > 1 then
      raise exception 'saia_do_casal_atual';
    end if;
    update public.couple_members set left_at = now()
    where couple_id = v_current and user_id = v_me;
  end if;

  insert into public.couple_members (couple_id, user_id) values (v_target, v_me)
  on conflict (couple_id, user_id) do update set left_at = null, joined_at = now();
  return v_target;
end $$;

create function public.leave_couple()
returns void language sql security definer set search_path = '' as $$
  update public.couple_members set left_at = now()
  where user_id = auth.uid() and left_at is null
$$;

-- ========== MISSÕES ==========
create function public.create_mission(p_title text, p_hint text, p_hearts smallint)
returns public.missions language plpgsql security definer set search_path = '' as $$
declare v_row public.missions;
begin
  insert into public.missions (couple_id, title, hint, hearts, from_user)
  values (private.require_couple(), btrim(p_title),
          coalesce(nullif(btrim(p_hint), ''), 'Sem dica. Boa sorte!'), p_hearts, auth.uid())
  returning * into v_row;
  return v_row;
end $$;

create function public.mark_mission_done(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.missions set status = 'em_revisao', completed_at = now()
  where id = p_id and couple_id = private.require_couple()
    and status = 'aberta' and from_user <> auth.uid();
  if not found then raise exception 'acao_nao_permitida'; end if;
end $$;

create function public.approve_mission(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- O filtro por status impede aprovar (e contar corações) duas vezes.
  update public.missions set status = 'aprovada', approved_at = now()
  where id = p_id and couple_id = private.require_couple()
    and status = 'em_revisao' and from_user = auth.uid();
  if not found then raise exception 'acao_nao_permitida'; end if;
end $$;

create function public.redo_mission(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.missions set status = 'aberta', completed_at = null, approved_at = null
  where id = p_id and couple_id = private.require_couple()
    and status = 'em_revisao' and from_user = auth.uid();
  if not found then raise exception 'acao_nao_permitida'; end if;
end $$;

create function public.remove_mission(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.missions
  where id = p_id and couple_id = private.require_couple()
    and status <> 'aprovada' and from_user = auth.uid();
  if not found then raise exception 'acao_nao_permitida'; end if;
end $$;

create function public.toggle_favorite(p_mission_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_couple uuid := private.require_couple();
begin
  delete from public.mission_favorites
  where mission_id = p_mission_id and user_id = auth.uid() and couple_id = v_couple;
  if found then return false; end if;

  insert into public.mission_favorites (mission_id, couple_id, user_id)
  select id, couple_id, auth.uid() from public.missions
  where id = p_mission_id and couple_id = v_couple;
  if not found then raise exception 'missao_nao_encontrada'; end if;
  return true;
end $$;

-- ========== PRÊMIOS ==========
create function public.add_reward(p_title text, p_cost integer, p_icon text default null)
returns public.rewards language plpgsql security definer set search_path = '' as $$
declare v_row public.rewards;
begin
  insert into public.rewards (couple_id, title, cost, icon, offered_by)
  values (private.require_couple(), btrim(p_title), p_cost, p_icon, auth.uid())
  returning * into v_row;
  return v_row;
end $$;

-- Retornos iguais ao tipo RemoveRewardResult do front.
create function public.remove_reward(p_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_reward public.rewards;
begin
  select * into v_reward from public.rewards
  where id = p_id and couple_id = private.require_couple() and active
  for update;
  if not found then return 'not_found'; end if;
  if v_reward.offered_by <> auth.uid() then return 'not_owner'; end if;
  if exists (select 1 from public.redemptions
             where reward_id = p_id and status = 'pendente') then
    return 'pending_redemption';
  end if;

  update public.rewards set active = false where id = p_id;
  return 'removed';
end $$;

-- ========== SALDO ==========
create function private.balance_of(p_couple uuid, p_user uuid)
returns integer language sql stable security definer set search_path = '' as $$
  select (
    coalesce((select sum(hearts) from public.missions
              where couple_id = p_couple and status = 'aprovada' and from_user <> p_user), 0)
    - coalesce((select sum(cost_paid) from public.redemptions
                where couple_id = p_couple and redeemed_by = p_user), 0)
  )::integer
$$;

create function public.redeem_reward(p_reward_id uuid)
returns public.redemptions language plpgsql security definer set search_path = '' as $$
declare
  v_couple uuid := private.require_couple();
  v_me uuid := auth.uid();
  v_reward public.rewards;
  v_row public.redemptions;
begin
  -- Fica preso até o fim da transação.
  perform pg_advisory_xact_lock(hashtextextended(v_couple::text || v_me::text, 0));

  select * into v_reward from public.rewards
  where id = p_reward_id and couple_id = v_couple for update;

  if v_reward.id is null or not v_reward.active or v_reward.offered_by = v_me then
    raise exception 'premio_indisponivel';
  end if;
  if private.balance_of(v_couple, v_me) < v_reward.cost then
    raise exception 'saldo_insuficiente';
  end if;

  insert into public.redemptions (couple_id, reward_id, redeemed_by, cost_paid)
  values (v_couple, v_reward.id, v_me, v_reward.cost)
  returning * into v_row;
  return v_row;
end $$;

create function public.deliver_redemption(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.redemptions d set status = 'entregue', delivered_at = now()
  from public.rewards r
  where d.id = p_id and d.couple_id = private.require_couple()
    and d.status = 'pendente'
    and r.id = d.reward_id and r.offered_by = auth.uid();
  if not found then raise exception 'acao_nao_permitida'; end if;
end $$;

-- ========== APAGAR MEUS DADOS ==========
-- Anonimiza o perfil e encerra o vínculo. O histórico compartilhado continua
-- para a outra pessoa, inclusive os textos escritos por quem saiu.
create function public.delete_my_data()
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.mission_favorites where user_id = auth.uid();
  update public.couple_members set left_at = now()
  where user_id = auth.uid() and left_at is null;
  update public.profiles set name = 'Conta apagada' where id = auth.uid();
end $$;

-- ========== PERMISSÕES DAS FUNÇÕES ==========
revoke execute on all functions in schema public from public, anon;
revoke execute on all functions in schema private from public, anon;

grant execute on function private.my_couple_id(), private.shares_my_couple(uuid) to authenticated;

grant execute on function
  public.create_couple(), public.join_couple(text), public.leave_couple(),
  public.create_mission(text, text, smallint), public.mark_mission_done(uuid),
  public.approve_mission(uuid), public.redo_mission(uuid), public.remove_mission(uuid),
  public.toggle_favorite(uuid), public.add_reward(text, integer, text),
  public.remove_reward(uuid), public.redeem_reward(uuid),
  public.deliver_redemption(uuid), public.delete_my_data()
to authenticated;
```

Os códigos de convite têm cerca de 887 milhões de combinações. Para produção, vale limitar tentativas de `join_couple` e ativar o CAPTCHA no login anônimo.

---

## 5. Mapeamento arquivo por arquivo

```bash
npm install @supabase/supabase-js
```

### 5.1 `src/lib/supabase.ts` (novo)

```ts
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export async function ensureSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user;
  const { data: signIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signIn.user!;
}
```

Os tipos do banco podem ser gerados com `npx supabase gen types typescript --project-id <id> > src/types/database.ts`.

### 5.2 Mudanças que atravessam o app

**IDs passam de `number` para `string` (uuid).** Ajuste:

- `types/index.ts`: `Mission.id`, `Reward.id`, `Redemption.id`, `Redemption.rewardId`.
- `MissionsView`: `useState<number | null>` e os `onSelect`.
- `MissionOnboarding` e `isOnboardingProgress`: `missionId` (hoje exige `typeof === "number"`).
- `RewardsView`: `selectedRewardId`, `selectedRedemptionId`, `confirmingRewardId`.
- Assinaturas `(id: number)` em `MissionSheet`, `MissionList`, `MissionCard`, `NewMissionModal` e nos sheets de prêmio.

**`PlayerId` pode continuar `"a" | "b"`.** Trate `"a"` como eu e `"b"` como a outra pessoa, convertendo na leitura. Assim as telas quase não mudam:

```ts
const toPlayer = (userId: string): PlayerId => (userId === me.id ? "a" : "b");

const toMission = (row: MissionRow, favorites: Set<string>): Mission => ({
  id: row.id,
  title: row.title,
  hint: row.hint,
  hearts: row.hearts as MissionHearts,
  status: row.status,
  from: toPlayer(row.from_user),
  createdAt: row.created_at,
  completedAt: row.completed_at,
  approvedAt: row.approved_at,
  favoriteBy: favorites.has(row.id) ? ["a"] : [],
});

const toReward = (row: RewardRow): Reward => ({
  id: row.id,
  title: row.title,
  cost: row.cost,
  icon: row.icon ?? undefined,
  offeredBy: toPlayer(row.offered_by),
  active: row.active,
  createdAt: row.created_at,
});

const toRedemption = (row: RedemptionRow): Redemption => ({
  id: row.id,
  rewardId: row.reward_id,
  redeemedBy: toPlayer(row.redeemed_by),
  costPaid: row.cost_paid,
  status: row.status,
  createdAt: row.created_at,
  deliveredAt: row.delivered_at,
});
```

**As ações viram assíncronas.** Funções que hoje devolvem `boolean` ou `id` passam a devolver `Promise`. Os componentes precisam de `await`, estado de envio (desabilitar o botão) e tratamento de erro. Isso vale para `addMission`, `addReward`, `removeReward`, `redeemReward` e `deliverRedemption`.

**Falta um estado de carregamento.** `ProfileRequired` e `Home` (`App.tsx`) redirecionam na hora. Sem um `loading` no contexto, todo reload manda a pessoa para `/comecar` antes de o Supabase responder.

### 5.3 `contexts/AppProvider.tsx`

| Hoje | Passa a ser |
|---|---|
| `profile` em `localStorage` | `select` em `profiles` |
| `saveProfile` | `upsert` em `profiles` |
| `isPaired` | existe linha minha ativa em `couple_members` |
| `completePairing` | recarregar o casal depois da RPC |
| `leaveCouple` | `rpc("leave_couple")` |
| `deleteMyData` | `rpc("delete_my_data")` + `auth.signOut()` |
| `players` | perfis dos dois membros |
| `currentPlayer` / `setCurrentPlayer` | sempre `"a"`; remover o setter |
| `demo-data-cleared` | remover |
| `settings` | sem mudança |

```ts
const me = await ensureSession();

const { data: profile } = await supabase
  .from("profiles").select("name, color").eq("id", me.id).maybeSingle();

// saveProfile: insert na primeira vez, update depois.
const { data: updated, error } = await supabase
  .from("profiles").update({ name, color }).eq("id", me.id).select();
if (error) throw error;
if (updated.length === 0) {
  const { error: insertError } = await supabase
    .from("profiles").insert({ id: me.id, name, color });
  if (insertError) throw insertError;
}

// casal e parceiro (o RLS já limita ao meu casal)
const { data: members } = await supabase
  .from("couple_members")
  .select("user_id, left_at, profiles(name, color)");
const paired = members?.some((m) => m.user_id === me.id && !m.left_at) ?? false;
const partner = members?.find((m) => m.user_id !== me.id);
```

Use `update` seguido de `insert` porque o `grant` de `update` só cobre `name` e `color`, e um `upsert` tentaria atualizar também o `id`.

A cor do parceiro pode continuar sendo a oposta da sua (como em `getPlayersForProfile`), já que as duas pessoas podem escolher a mesma no banco.

### 5.4 `pages/PairingView.tsx`

Apague `ALPHABET` e `fakeInviteCode`.

```ts
// Gerar código
const { data: code, error } = await supabase.rpc("create_couple");

// Entrar no casal
const { error } = await supabase.rpc("join_couple", { p_code: joinCode });
if (error) setCodeFeedback("Código inválido ou casal já completo.");
```

`saveProfile` precisa terminar (`await`) antes de ir para a etapa de pareamento. Atualize também o texto "Seus dados ficam neste aparelho".

### 5.5 `hooks/useMissions.ts`

| Função | Chamada |
|---|---|
| carga inicial | `from("missions").select()` + `from("mission_favorites").select("mission_id")` |
| `addMission` | `rpc("create_mission", { p_title, p_hint, p_hearts })` |
| `markMissionDone` | `rpc("mark_mission_done", { p_id })` |
| `approveMission` | `rpc("approve_mission", { p_id })` |
| `redoMission` | `rpc("redo_mission", { p_id })` |
| `removeMission` | `rpc("remove_mission", { p_id })` |
| `toggleFavorite` | `rpc("toggle_favorite", { p_mission_id })` |
| `clearMissions` | remover (coberto por `delete_my_data`) |
| `heartsOf` | sem mudança (derivado das missões carregadas) |

```ts
const { data, error } = await supabase
  .from("missions").select().order("created_at", { ascending: false });

const { data: created, error: createError } = await supabase.rpc("create_mission", {
  p_title: title, p_hint: hint, p_hearts: hearts,
});

const { error: approveError } = await supabase.rpc("approve_mission", { p_id: id });
```

O parâmetro `actor` deixa de ser necessário: o banco usa `auth.uid()`.

### 5.6 `hooks/useRewards.ts`

| Função | Chamada |
|---|---|
| carga inicial | `select` em `rewards` e `redemptions` |
| `addReward` | `rpc("add_reward", { p_title, p_cost, p_icon })` |
| `removeReward` | `rpc("remove_reward", { p_id })` |
| `redeemReward` | `rpc("redeem_reward", { p_reward_id })` |
| `deliverRedemption` | `rpc("deliver_redemption", { p_id })` |
| `clearRewards`, refs e `nextId` | remover |
| `spentOf`, `balanceOf`, `hasPendingRedemption` | sem mudança (só para a tela; o banco revalida) |

```ts
// Inclua os arquivados: o histórico precisa deles.
const { data: rewards } = await supabase
  .from("rewards").select().order("created_at", { ascending: false });

await supabase.rpc("add_reward", { p_title: title, p_cost: cost, p_icon: icon ?? null });

const { error } = await supabase.rpc("redeem_reward", { p_reward_id: id });
if (error?.message.includes("saldo_insuficiente")) { /* avisar */ }

const { data: result } = await supabase.rpc("remove_reward", { p_id: id });
// "removed" | "not_found" | "not_owner" | "pending_redemption"
```

### 5.7 Sincronização em tempo real (no `AppProvider`)

O mais simples é recarregar a tabela que mudou:

```ts
useEffect(() => {
  if (!coupleId) return;
  const channel = supabase.channel(`couple:${coupleId}`);
  const tables = ["profiles", "couple_members", "missions",
                  "mission_favorites", "rewards", "redemptions"];
  for (const table of tables) {
    channel.on("postgres_changes", { event: "*", schema: "public", table },
      () => void reload(table));
  }
  channel.subscribe();
  return () => { void supabase.removeChannel(channel); };
}, [coupleId, reload]);
```

Recarregue também depois de cada RPC e quando o app voltar ao primeiro plano (`visibilitychange`). Não dependa do payload de `DELETE`, que não passa pelo RLS e traz apenas a chave primária.

`notifyNewMission` deve sair de `MissionsView.submitNewMission` e passar para o evento `INSERT` de `missions`, quando `from_user !== me.id`. Isso só notifica com o app aberto; aviso com o app fechado exige Web Push (service worker + Edge Function).

### 5.8 Outros arquivos

| Arquivo | Mudança |
|---|---|
| `components/PlayerSwitch.tsx` e o bloco "Alternar perspectiva de teste" do `ProfileView` | remover |
| `pages/ProfileView.tsx` | remover `isOwnPerspective`; revisar os textos dos diálogos de sair e apagar |
| `components/MissionOnboarding.tsx` | o tutorial depende de trocar de perspectiva; reescrever as etapas 2 e 3 |
| `data/mockMissions.ts`, `MOCK_REWARDS` | remover (`REWARD_SUGGESTIONS` continua) |
| `data/players.ts` | `getPlayersForProfile` passa a receber o perfil real do parceiro |
| `src/Types.ts` | duplicata antiga de `types/index.ts`, aparentemente sem uso; pode apagar |

---

## 6. Variáveis de ambiente

Crie `.env.local` na raiz. Ele já é ignorado pelo Git pela regra `*.local`; um arquivo chamado apenas `.env` **não** é ignorado hoje.

```bash
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
```

- Os valores estão no painel do projeto, em *Project Settings → API Keys* (a chave *publishable* nova também serve no lugar da `anon`).
- Cadastre as duas na Vercel (*Settings → Environment Variables*) e faça um novo deploy.
- A chave `anon` é pública por definição; quem protege os dados é o RLS. **Nunca** use a `service_role` ou uma chave *secret* em variável `VITE_*`.

Para o TypeScript, crie `src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}
```

---

## 7. Ordem de implementação e testes

1. Criar o projeto, ativar o login anônimo e rodar o SQL (seções 2, 3 e 4).
2. `lib/supabase.ts`, `.env.local` e o estado de carregamento.
3. Perfil e pareamento.
4. Missões.
5. Prêmios e resgates.
6. Realtime e limpeza do modo de demonstração.

Teste com duas sessões separadas (uma janela normal e uma anônima):

- [ ] B entra com o código de A; uma terceira sessão recebe `casal_cheio`.
- [ ] A terceira sessão não lê nada (`select` retorna vazio).
- [ ] `insert` direto em `missions` pelo cliente é negado.
- [ ] Quem recebeu não consegue aprovar a própria missão.
- [ ] Dois resgates simultâneos com saldo para um só: apenas um passa.
- [ ] Prêmio com resgate pendente não é removido.
- [ ] Sair e voltar pelo mesmo código recupera o histórico.
