-- Run this once in Supabase SQL Editor so public visitors on pingwins.io/verify
-- can verify PINGWINS IDs and Certificate IDs without exposing private owner/location data.

create or replace function public.lookup_public_provenance(p_query text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := trim(coalesce(p_query, ''));
  v_upper text := upper(v_clean);
  v_num_text text;
  v_num int;
  v_padded text;
  v_candidates text[];
  v_sale record;
  v_sticker record;
  v_payload jsonb;
  v_photo text;
  v_cert text;
begin
  if v_clean = '' then
    return null;
  end if;

  v_candidates := array[v_clean, v_upper];
  v_num_text := substring(v_upper from '^(?:PW|PINGWINS)-0*([0-9]+)$');
  if v_num_text is not null then
    v_num := v_num_text::int;
    v_padded := lpad(v_num::text, 6, '0');
    v_candidates := v_candidates || array[
      'PW-' || v_padded,
      'PW-' || v_num::text,
      'PINGWINS-' || v_padded,
      'PINGWINS-' || v_num::text
    ];
  end if;

  -- 1. Check artwork_sales (privacy-safe columns only)
  select
    id,
    certificate_number,
    sticker_uid,
    artwork_title,
    artist_name,
    medium,
    registered_by,
    created_at
  into v_sale
  from public.artwork_sales
  where upper(coalesce(sticker_uid, '')) = any(v_candidates)
     or upper(coalesce(certificate_number, '')) = any(v_candidates)
  order by created_at desc
  limit 1;

  if found then
    return jsonb_build_object(
      'source', 'artwork_sales',
      'pingwins_id', coalesce(v_sale.sticker_uid, v_clean),
      'certificate_number', coalesce(v_sale.certificate_number, v_sale.id::text),
      'title', coalesce(v_sale.artwork_title, 'Authenticated Artwork'),
      'artist', coalesce(v_sale.artist_name, 'Verified Artist'),
      'medium', coalesce(v_sale.medium, 'Original Artwork'),
      'is_artwork', true,
      'registered_by', coalesce(nullif(trim(v_sale.registered_by), ''), 'Self-registered'),
      'registered_on', v_sale.created_at,
      'is_claimed', true,
      'photo_url', null
    );
  end if;

  -- 2. Check stickers registry (stripping private owner_name, email, and location)
  select id, uid, serial, payload, created_at
  into v_sticker
  from public.stickers
  where upper(coalesce(uid, '')) = any(v_candidates)
     or upper(coalesce(serial, '')) = any(v_candidates)
     or upper(coalesce(payload->>'nfc_id', '')) = any(v_candidates)
     or upper(coalesce(payload->>'uid', '')) = any(v_candidates)
     or upper(coalesce(payload->>'certificate_number', '')) = any(v_candidates)
     or (v_num is not null and (payload->>'minor') ~ '^[0-9]+$' and (payload->>'minor')::int = v_num)
  order by created_at desc
  limit 1;

  if found then
    v_payload := coalesce(v_sticker.payload, '{}'::jsonb);
    v_photo := coalesce(
      nullif(v_payload->>'photo_url', ''),
      nullif(v_payload->>'photo_path', '')
    );
    if v_photo is null and nullif(v_payload->>'photo_base64', '') is not null then
      v_photo := 'data:image/jpeg;base64,' || (v_payload->>'photo_base64');
    end if;

    v_cert := nullif(v_payload->>'certificate_number', '');
    if v_cert is null and (v_payload->>'minor') ~ '^[0-9]+$' then
      v_cert := 'CERT-' || (v_payload->>'minor') || '-' || upper(to_hex(abs(((v_payload->>'minor')::int) * 31)));
    end if;

    return jsonb_build_object(
      'source', 'stickers',
      'pingwins_id', coalesce(v_sticker.uid, v_payload->>'uid', v_sticker.serial, v_clean),
      'certificate_number', coalesce(v_cert, 'CERT-' || v_upper),
      'title', coalesce(nullif(v_payload->>'item_name', ''), 'Unclaimed PINGWINS Smart Tag'),
      'artist', coalesce(nullif(v_payload->>'brand', ''), 'Verified Maker'),
      'medium', coalesce(nullif(v_payload->>'category', ''), 'Registered Asset'),
      'is_artwork', coalesce(v_payload->>'category', '') ~* '(art|paint|sculpt|canvas|print|gallery|photo|draw|mixed)',
      'registered_by', coalesce(nullif(trim(v_payload->>'registered_by'), ''), 'Self-registered'),
      'registered_on', v_sticker.created_at,
      'is_claimed', (nullif(v_payload->>'item_name', '') is not null or nullif(v_payload->>'owner_name', '') is not null),
      'photo_url', v_photo
    );
  end if;

  return null;
end;
$$;

grant execute on function public.lookup_public_provenance(text) to anon, authenticated;
