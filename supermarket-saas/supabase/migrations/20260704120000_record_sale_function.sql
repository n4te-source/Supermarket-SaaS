-- Records a full sale atomically: creates the order, its line items,
-- the payment record, and decrements stock for each product sold.
-- If anything fails partway (e.g. insufficient stock), the whole
-- transaction rolls back - nothing is left half-recorded.
--
-- p_items shape: [{ "product_id": "...", "quantity": 2, "unit_price": 43000 }, ...]

create or replace function record_sale(
  p_business_id uuid,
  p_cashier_id uuid,
  p_items jsonb,
  p_payment_method text,
  p_payment_reference text default null
)
returns uuid
language plpgsql
as $$
declare
  v_order_id uuid;
  v_total numeric(12,2) := 0;
  v_order_number varchar;
  item jsonb;
  v_product_id uuid;
  v_quantity int;
  v_unit_price numeric(12,2);
  v_current_stock int;
begin
  select coalesce(sum((elem->>'quantity')::int * (elem->>'unit_price')::numeric), 0)
  into v_total
  from jsonb_array_elements(p_items) elem;

  if v_total <= 0 then
    raise exception 'Cannot record a sale with no items';
  end if;

  v_order_number := 'ORD-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-' || substr(md5(random()::text), 1, 4);

  insert into orders (business_id, cashier_id, order_number, status, total)
  values (p_business_id, p_cashier_id, v_order_number, 'paid', v_total)
  returning id into v_order_id;

  for item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (item->>'product_id')::uuid;
    v_quantity := (item->>'quantity')::int;
    v_unit_price := (item->>'unit_price')::numeric;

    select stock_quantity into v_current_stock
    from products
    where id = v_product_id and business_id = p_business_id
    for update;

    if v_current_stock is null then
      raise exception 'Product % not found for this business', v_product_id;
    end if;

    if v_current_stock < v_quantity then
      raise exception 'Not enough stock for product %: have %, need %', v_product_id, v_current_stock, v_quantity;
    end if;

    insert into order_items (order_id, product_id, quantity, unit_price, subtotal)
    values (v_order_id, v_product_id, v_quantity, v_unit_price, v_quantity * v_unit_price);

    update products
    set stock_quantity = stock_quantity - v_quantity
    where id = v_product_id;
  end loop;

  insert into payments (order_id, method, amount, reference)
  values (v_order_id, p_payment_method, v_total, p_payment_reference);

  return v_order_id;
end;
$$;
