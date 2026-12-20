-- FinancePro schema. Jalankan di Supabase SQL Editor sebagai project owner.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null,
 full_name text,
 role text not null default 'owner' check(role in ('owner','admin','finance','viewer')),
 created_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email,full_name,role) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name','Owner'),'owner') on conflict(id) do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create table if not exists public.banks(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, account_number text, balance numeric(18,2) not null default 0 check(balance>=0), created_at timestamptz not null default now()
);
create table if not exists public.categories(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, type text not null check(type in ('income','expense')), created_at timestamptz not null default now()
);
create table if not exists public.transactions(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 transaction_date date not null default current_date, description text not null, amount numeric(18,2) not null check(amount>0),
 type text not null check(type in ('income','expense')), bank_id uuid not null references public.banks(id), category_id uuid not null references public.categories(id),
 created_at timestamptz not null default now()
);
create table if not exists public.transfers(
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 transfer_date date not null default current_date, from_bank_id uuid not null references public.banks(id), to_bank_id uuid not null references public.banks(id),
 amount numeric(18,2) not null check(amount>0), note text, created_at timestamptz not null default now(), check(from_bank_id<>to_bank_id)
);
alter table public.profiles enable row level security;
alter table public.banks enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.transfers enable row level security;
-- Isolasi data: user hanya dapat mengakses baris miliknya sendiri.
create policy "profile own read" on public.profiles for select to authenticated using(id=auth.uid());
create policy "profile own update" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "banks own all" on public.banks for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "categories own all" on public.categories for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "transactions own all" on public.transactions for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "transfers own all" on public.transfers for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
-- Transfer atomik: cek saldo, kurangi rekening asal, tambah rekening tujuan, catat transfer.
create or replace function public.make_bank_transfer(p_from_bank_id uuid,p_to_bank_id uuid,p_amount numeric,p_transfer_date date,p_note text)
returns void language plpgsql security invoker set search_path=public as $$
declare v_balance numeric;
begin
 if p_amount<=0 or p_from_bank_id=p_to_bank_id then raise exception 'Nominal atau rekening tidak valid'; end if;
 select balance into v_balance from public.banks where id=p_from_bank_id and user_id=auth.uid() for update;
 if not found then raise exception 'Rekening asal tidak ditemukan'; end if;
 if v_balance<p_amount then raise exception 'Saldo tidak mencukupi'; end if;
 update public.banks set balance=balance-p_amount where id=p_from_bank_id and user_id=auth.uid();
 update public.banks set balance=balance+p_amount where id=p_to_bank_id and user_id=auth.uid();
 if not found then raise exception 'Rekening tujuan tidak ditemukan'; end if;
 insert into public.transfers(user_id,from_bank_id,to_bank_id,amount,transfer_date,note) values(auth.uid(),p_from_bank_id,p_to_bank_id,p_amount,p_transfer_date,p_note);
end $$;
-- Trigger untuk mengubah saldo otomatis saat transaksi dibuat.
create or replace function public.apply_transaction_balance() returns trigger language plpgsql security invoker set search_path=public as $$
begin
 if new.type='income' then update public.banks set balance=balance+new.amount where id=new.bank_id and user_id=auth.uid();
 else update public.banks set balance=balance-new.amount where id=new.bank_id and user_id=auth.uid() and balance>=new.amount; if not found then raise exception 'Saldo rekening tidak mencukupi'; end if; end if;
 return new;
end $$;
drop trigger if exists transaction_balance_trigger on public.transactions;
create trigger transaction_balance_trigger before insert on public.transactions for each row execute function public.apply_transaction_balance();
