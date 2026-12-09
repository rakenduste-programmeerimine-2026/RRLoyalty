-- Donating an unused prize-stop gift card (issue #124). Rules: docs/program-rules.md (Perks).
-- The rules themselves are in src/lib/perks.ts; this function only stores their
-- result, so that a card can only be donated once and never after it was used.
--
-- Only the server (service_role, via SUPABASE_SECRET_KEY) may call it.

-- The perk's choice becomes a donation and the perk is spent, the gift card is
-- removed, and the donation is saved, all in one transaction. The row lock on the
-- perk makes a second call (a double tap, or "Märgi kasutatuks") wait and then
-- find the perk spent, so exactly one wins and the other returns false.
create function public.donate_gift_card(
  p_member_id uuid,
  p_perk_id   bigint,
  p_at        timestamptz,
  p_school    text
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_amount numeric;
begin
  select g.amount into v_amount
  from public.perks p
  join public.gift_cards g on g.perk_id = p.id
  where p.id = p_perk_id
    and p.member_id = p_member_id
    and p.source = 'rail'
    and p.choose_by is not null
    and p.choice = 'gift_card'
    and p.redeemed_at is null
    and g.valid_until > p_at
  for update of p;

  if not found then
    return false;
  end if;

  update public.perks
  set choice = 'donation',
      redeemed_at = p_at
  where id = p_perk_id;

  delete from public.gift_cards where perk_id = p_perk_id;

  insert into public.donations (member_id, perk_id, amount, school, created_at)
  values (p_member_id, p_perk_id, v_amount, p_school, p_at);

  return true;
end;
$$;

revoke execute on function public.donate_gift_card(uuid, bigint, timestamptz, text)
  from public, anon, authenticated;
grant execute on function public.donate_gift_card(uuid, bigint, timestamptz, text)
  to service_role;
