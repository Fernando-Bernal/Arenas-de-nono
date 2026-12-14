create extension if not exists btree_gist;

create table if not exists properties (
  id serial primary key,
  name text not null unique,
  color text not null
);

create table if not exists clients (
  id serial primary key,
  name text,
  dni text,
  email text,
  phone text,
  patente text,
  notes text
);

create table if not exists bookings (
  id serial primary key,
  property_id int not null references properties(id),
  client_id int references clients(id),
  check_in date not null,
  check_out date not null,
  guests int,
  source text not null check (source in ('airbnb', 'alquiler_argentina', 'directo', 'otro')),
  status text not null default 'confirmada' check (status in ('confirmada', 'cancelada')),
  total_amount numeric(12, 2) not null,
  currency text not null check (currency in ('ARS', 'USD')),
  notes text,
  external_uid text unique,
  check (check_out > check_in),
  -- check_out es exclusivo: otra reserva puede empezar ese mismo día.
  exclude using gist (property_id with =, daterange(check_in, check_out) with &&)
    where (status <> 'cancelada')
);

create table if not exists payments (
  id serial primary key,
  booking_id int not null references bookings(id) on delete cascade,
  amount numeric(12, 2) not null,
  currency text not null check (currency in ('ARS', 'USD')),
  paid_at date not null,
  kind text not null check (kind in ('seña', 'saldo', 'otro')),
  method text,
  notes text
);

create table if not exists expenses (
  id serial primary key,
  property_id int not null references properties(id),
  date date not null,
  amount numeric(12, 2) not null,
  currency text not null check (currency in ('ARS', 'USD')),
  category text not null,
  notes text
);

insert into properties (name, color) values
  ('La Ernestina', '#f4b8cb'),
  ('Arenas de río', '#f0dcaa'),
  ('Arenas de mar', '#a8cbf0')
on conflict (name) do nothing;
