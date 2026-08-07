-- Daily sales for the last 7 days (including days with zero sales)
create or replace function get_daily_sales(p_business_id uuid)
returns table(day text, day_date date, sales numeric)
language sql
as $$
  select
    to_char(d, 'Dy') as day,
    d as day_date,
    coalesce(sum(o.total), 0) as sales
  from generate_series(current_date - interval '6 days', current_date, interval '1 day') as d
  left join orders o
    on o.business_id = p_business_id
    and o.status = 'paid'
    and date(o.created_at) = d
  group by d
  order by d;
$$;

-- Top selling products by revenue, all-time
create or replace function get_top_products(p_business_id uuid, p_limit int default 5)
returns table(product_name text, units_sold bigint, revenue numeric)
language sql
as $$
  select
    p.name as product_name,
    sum(oi.quantity)::bigint as units_sold,
    sum(oi.subtotal) as revenue
  from order_items oi
  join orders o on o.id = oi.order_id
  join products p on p.id = oi.product_id
  where o.business_id = p_business_id and o.status = 'paid'
  group by p.name
  order by revenue desc
  limit p_limit;
$$;

-- Monthly profit trend for the last N months (default 6)
create or replace function get_profit_trend(p_business_id uuid, p_months int default 6)
returns table(month text, month_date date, profit numeric)
language sql
as $$
  select
    to_char(m, 'Mon') as month,
    m as month_date,
    coalesce(sum(oi.quantity * (oi.unit_price - coalesce(p.cost_price, 0))), 0) as profit
  from generate_series(
    date_trunc('month', current_date) - (p_months - 1) * interval '1 month',
    date_trunc('month', current_date),
    interval '1 month'
  ) as m
  left join orders o
    on o.business_id = p_business_id
    and o.status = 'paid'
    and date_trunc('month', o.created_at) = m
  left join order_items oi on oi.order_id = o.id
  left join products p on p.id = oi.product_id
  group by m
  order by m;
$$;

-- Top-level summary metrics for the metric cards
create or replace function get_summary_metrics(p_business_id uuid)
returns table(weekly_revenue numeric, total_products bigint, total_sales bigint, avg_sale_value numeric)
language sql
as $$
  select
    (select coalesce(sum(total), 0) from orders where business_id = p_business_id and status = 'paid' and created_at >= now() - interval '7 days'),
    (select count(*) from products where business_id = p_business_id),
    (select count(*) from orders where business_id = p_business_id and status = 'paid'),
    (select coalesce(avg(total), 0) from orders where business_id = p_business_id and status = 'paid');
$$;
