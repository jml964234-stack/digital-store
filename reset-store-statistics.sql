-- إعادة ضبط إحصائيات المتجر بأمان: حذف الطلبات والتقييمات فقط.
-- لا يتم حذف المنتجات أو التصنيفات أو الأسئلة أو أكواد الخصم.
create or replace function public.reset_store_statistics()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_orders integer := 0;
  deleted_reviews integer := 0;
begin
  if auth.uid() is null or not exists (
    select 1 from public.store_owners so where so.user_id = auth.uid()
  ) then
    raise exception 'غير مصرح: هذه العملية متاحة لمالك المتجر فقط.';
  end if;

  delete from public.store_orders where true;
  get diagnostics deleted_orders = row_count;

  delete from public.product_reviews where true;
  get diagnostics deleted_reviews = row_count;

  return jsonb_build_object(
    'deleted_orders', deleted_orders,
    'deleted_reviews', deleted_reviews
  );
end;
$$;

revoke all on function public.reset_store_statistics() from public;
revoke all on function public.reset_store_statistics() from anon;
grant execute on function public.reset_store_statistics() to authenticated;
