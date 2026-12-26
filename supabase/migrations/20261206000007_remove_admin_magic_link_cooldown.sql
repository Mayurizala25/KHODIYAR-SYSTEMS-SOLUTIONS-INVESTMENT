-- Password sign-in no longer uses the Magic Link request cooldown.
drop function if exists public.claim_admin_magic_link_email(text);
drop table if exists public.admin_magic_link_cooldowns;
