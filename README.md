# FinCouple 💰

Aplicativo web de gestão financeira para casais — controle de gastos, rendas, metas e orçamentos com sincronização em tempo real entre dispositivos.

## Funcionalidades

- **Dashboard** — visão geral do mês: saldo, gastos por categoria, evolução histórica e acerto de contas entre os parceiros
- **Gastos** — cadastro de despesas (fixas, únicas ou parceladas), filtros, orçamentos por categoria e exportação CSV
- **Rendas** — registro de rendas extras (freelance, investimentos, bônus, aluguel) além do salário fixo
- **Metas** — metas financeiras com progresso, prazo e cálculo de contribuição mensal necessária
- **Insights com IA** — análise dos gastos e planejamento de distribuição ideal do orçamento via Gemini
- **Perfis** — cadastro dos dois membros com salário líquido para cálculo proporcional das despesas compartilhadas
- **Sincronização em tempo real** — alterações em um dispositivo aparecem instantaneamente no outro
- **Dark mode** — tema escuro por padrão, com toggle para claro
- **PWA** — instalável como app no celular e desktop

## Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Estilização:** Tailwind CSS v3
- **Gráficos:** Recharts
- **Estado global:** Zustand
- **Backend / Auth / Realtime:** Supabase (PostgreSQL + Auth + Realtime)
- **Deploy:** Vercel

## Configuração local

### 1. Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com) (plano gratuito)

### 2. Criar o projeto no Supabase

Crie um projeto e execute o seguinte SQL no **SQL Editor**:

```sql
create table persons (
  id text not null,
  user_id uuid references auth.users not null,
  name text not null default '',
  net_monthly_salary numeric not null default 0,
  primary key (id, user_id)
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  description text not null,
  amount numeric not null,
  category text not null,
  owner text not null,
  type text not null,
  month text not null,
  installments integer,
  created_at timestamptz default now()
);

create table incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  description text not null,
  amount numeric not null,
  category text not null,
  person text not null,
  type text not null,
  month text not null,
  created_at timestamptz default now()
);

create table goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  description text,
  target_amount numeric not null,
  current_amount numeric not null default 0,
  target_date text not null,
  assigned_to text not null,
  created_at timestamptz default now()
);

create table budgets (
  user_id uuid references auth.users not null,
  category text not null,
  amount numeric not null,
  primary key (user_id, category)
);

-- Row Level Security
alter table persons enable row level security;
alter table expenses enable row level security;
alter table incomes enable row level security;
alter table goals enable row level security;
alter table budgets enable row level security;

create policy "own data" on persons for all using (auth.uid() = user_id);
create policy "own data" on expenses for all using (auth.uid() = user_id);
create policy "own data" on incomes for all using (auth.uid() = user_id);
create policy "own data" on goals for all using (auth.uid() = user_id);
create policy "own data" on budgets for all using (auth.uid() = user_id);

-- Realtime
alter publication supabase_realtime add table persons;
alter publication supabase_realtime add table expenses;
alter publication supabase_realtime add table incomes;
alter publication supabase_realtime add table goals;
alter publication supabase_realtime add table budgets;
```

### 3. Variáveis de ambiente

Copie o arquivo de exemplo e preencha com suas chaves do Supabase (Settings → API):

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key-aqui
```

### 4. Instalar e rodar

```bash
npm install
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173).

## Deploy no Vercel

1. Faça o push do repositório para o GitHub
2. Importe o projeto no [Vercel](https://vercel.com)
3. Em **Settings → Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Clique em **Deploy**

## Insights com IA (opcional)

A funcionalidade de análise de gastos usa a [API do Gemini](https://aistudio.google.com/app/apikey) (gratuita). Para ativar:

1. Gere uma chave em [aistudio.google.com](https://aistudio.google.com/app/apikey)
2. No app, vá em **Metas** e clique no ícone de IA para inserir a chave

A chave é salva apenas no seu dispositivo (localStorage) e nunca enviada ao servidor.
