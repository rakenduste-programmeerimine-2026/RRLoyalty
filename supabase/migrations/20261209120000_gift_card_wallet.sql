-- Gift cards added to the wallet (issue #123). "Lisa walletisse" stays simulated:
-- no real Apple or Google Wallet pass, but the card then shows in Wallet-kaart.
-- Only the server (service_role) writes it, like the other card columns.

alter table public.gift_cards
  add column wallet_added_at timestamptz;
