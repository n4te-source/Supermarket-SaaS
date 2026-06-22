-- BUSINESSES
create table businesses (
  id uuid default gen_random_uuid() primary key,
  name varchar not null,
  created_at timestamp default now()
);

-- USERS (linked to Supabase Auth)
create table users (
  id uuid references auth.users(id) on delete cascade primary key,
  business_id uuid references businesses(id) on delete cascade,
  name varchar not null,
  email varchar unique not null,
  role varchar check (role in ('cashier', 'manager', 'owner')) not null,
  created_at timestamp default now()
);

-- CATEGORIES
create table categories (
  id uuid default gen_random_uuid() primary key,
  business_id uuid references businesses(id) on delete cascade,
  name varchar not null,
  created_at timestamp default now()
);

-- PRODUCTS
create table products (
  id uuid default gen_random_uuid() primary key,
  business_id uuid references businesses(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name varchar not null,
  price decimal(10,2) not null,
  stock_quantity int not null default 0,
  low_stock_threshold int default 5,
  created_at timestamp default now()
);

-- SUPPLIERS
create table suppliers (
  id uuid default gen_random_uuid() primary key,
  business_id uuid references businesses(id) on delete cascade,
  name varchar not null,
  contact varchar,
  created_at timestamp default now()
);

-- ORDERS
create table orders (
  id uuid default gen_random_uuid() primary key,
  business_id uuid references businesses(id) on delete cascade,
  cashier_id uuid references users(id) on delete set null,
  order_number varchar not null,
  status varchar check (status in ('pending', 'paid', 'void')) default 'pending',
  total decimal(10,2) not null,
  created_at timestamp default now()
);

-- ORDER ITEMS
create table order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity int not null,
  unit_price decimal(10,2) not null,
  subtotal decimal(10,2) not null
);

-- PAYMENTS
create table payments (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id) on delete cascade,
  method varchar check (method in ('cash', 'card', 'transfer')) not null,
  amount decimal(10,2) not null,
  reference varchar,
  paid_at timestamp default now()
);
