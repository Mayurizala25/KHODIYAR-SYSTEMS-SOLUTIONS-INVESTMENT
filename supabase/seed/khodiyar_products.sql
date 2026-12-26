-- KHODIYAR sample hardware catalog (safe to run more than once).
-- GST is managed globally in public.store_settings; this seed leaves those settings untouched.
-- Product photos reference existing, local assets under public/images/products/.

begin;

with seed_products (
  sku, name, slug, category_slug, brand, price, mrp, discount_percent,
  image, short_specs, description, warranty, specifications, is_featured,
  stock_quantity, low_stock_threshold
) as (
  values
    (
      'KH-SEED-CPU-001', 'Intel Core i5-12400 Desktop Processor', 'khodiyar-seed-intel-core-i5-12400', 'processors', 'Intel',
      14990.00, 16900.00, 11, '/images/products/processor.jpg', '6 cores / 12 threads · up to 4.4 GHz · LGA1700',
      'Six-core 12th-generation desktop processor for responsive gaming and everyday productivity. Includes Intel stock cooler.',
      '3 years', '[{"label":"Cores / Threads","value":"6 / 12"},{"label":"Max turbo frequency","value":"4.4 GHz"},{"label":"Socket","value":"LGA1700"},{"label":"Cache","value":"18 MB"}]'::jsonb, true, 12, 3
    ),
    (
      'KH-SEED-MB-001', 'MSI PRO B760M-A WiFi DDR5 Motherboard', 'khodiyar-seed-msi-pro-b760m-a-wifi-ddr5', 'motherboards', 'MSI',
      17990.00, 19990.00, 10, '/images/products/motherboard.jpg', 'Intel B760 · DDR5 · Wi-Fi 6E · mATX',
      'Micro-ATX motherboard for Intel LGA1700 processors with DDR5 memory support, onboard Wi-Fi 6E and PCIe 4.0 storage.',
      '3 years', '[{"label":"Chipset","value":"Intel B760"},{"label":"Memory","value":"DDR5, 4 slots"},{"label":"Wireless","value":"Wi-Fi 6E and Bluetooth"},{"label":"Form factor","value":"Micro-ATX"}]'::jsonb, true, 7, 2
    ),
    (
      'KH-SEED-RAM-001', 'Kingston FURY Beast 16GB DDR5 5600MHz', 'khodiyar-seed-kingston-fury-beast-16gb-ddr5', 'ram', 'Kingston',
      4290.00, 4990.00, 14, '/images/products/ram.jpg', '16GB · DDR5 · 5600 MT/s · 1 x 16GB',
      'Reliable 16GB DDR5 desktop memory module with a low-profile heat spreader, suited to modern gaming and productivity builds.',
      'Lifetime limited', '[{"label":"Capacity","value":"16 GB"},{"label":"Memory type","value":"DDR5 UDIMM"},{"label":"Rated speed","value":"5600 MT/s"},{"label":"Configuration","value":"1 x 16 GB"}]'::jsonb, true, 20, 5
    ),
    (
      'KH-SEED-SSD-001', 'Samsung 990 EVO 1TB NVMe SSD', 'khodiyar-seed-samsung-990-evo-1tb-nvme', 'ssd', 'Samsung',
      7990.00, 8990.00, 11, '/images/products/ssd.jpg', '1TB · M.2 2280 · PCIe 4.0 x4 / 5.0 x2',
      'Compact 1TB NVMe solid-state drive for fast operating-system startup, application loads and file transfers.',
      '5 years limited', '[{"label":"Capacity","value":"1 TB"},{"label":"Interface","value":"NVMe PCIe 4.0 x4 / 5.0 x2"},{"label":"Form factor","value":"M.2 2280"},{"label":"NAND","value":"Samsung V-NAND"}]'::jsonb, true, 15, 4
    ),
    (
      'KH-SEED-HDD-001', 'Seagate BarraCuda 2TB 3.5-inch HDD', 'khodiyar-seed-seagate-barracuda-2tb-hdd', 'hdd', 'Seagate',
      5790.00, 6490.00, 11, '/images/products/hdd.jpg', '2TB · 3.5-inch · SATA 6Gb/s · 7200 RPM',
      '2TB internal desktop hard drive for additional game, media and document storage.',
      '2 years limited', '[{"label":"Capacity","value":"2 TB"},{"label":"Drive size","value":"3.5 inch"},{"label":"Interface","value":"SATA 6Gb/s"},{"label":"Rotation speed","value":"7200 RPM"}]'::jsonb, false, 9, 3
    ),
    (
      'KH-SEED-GPU-001', 'Gigabyte GeForce RTX 4060 WINDFORCE OC 8GB', 'khodiyar-seed-gigabyte-geforce-rtx-4060-windforce', 'graphics-cards', 'Gigabyte',
      29990.00, 32990.00, 9, '/images/products/gpu.jpg', '8GB GDDR6 · PCIe 4.0 · dual-fan cooling',
      'GeForce RTX 4060 graphics card with 8GB GDDR6 memory, efficient dual-fan cooling and modern ray-tracing support.',
      '3 years', '[{"label":"GPU","value":"NVIDIA GeForce RTX 4060"},{"label":"Memory","value":"8 GB GDDR6"},{"label":"Memory bus","value":"128-bit"},{"label":"Cooling","value":"WINDFORCE dual fan"}]'::jsonb, true, 5, 2
    ),
    (
      'KH-SEED-MON-001', 'Acer Nitro VG240Y 23.8-inch Full HD Monitor', 'khodiyar-seed-acer-nitro-vg240y-monitor', 'monitors', 'Acer',
      9990.00, 11990.00, 17, '/images/products/monitor.jpg', '23.8-inch IPS · 1920 x 1080 · 100Hz · HDMI',
      '23.8-inch Full HD IPS monitor with a smooth 100Hz refresh rate for home, study and gaming setups.',
      '3 years', '[{"label":"Panel","value":"23.8 inch IPS"},{"label":"Resolution","value":"1920 x 1080"},{"label":"Refresh rate","value":"100 Hz"},{"label":"Inputs","value":"HDMI, DisplayPort"}]'::jsonb, true, 8, 2
    ),
    (
      'KH-SEED-CASE-001', 'Ant Esports ICE-110 Mid Tower Gaming Cabinet', 'khodiyar-seed-ant-esports-ice-110-cabinet', 'cabinets', 'Ant Esports',
      3290.00, 3790.00, 13, '/images/products/cabinet.jpg', 'Mid tower · ATX / mATX / Mini-ITX · front mesh',
      'Airflow-focused mid-tower cabinet supporting standard ATX, Micro-ATX and Mini-ITX builds with front mesh ventilation.',
      '1 year', '[{"label":"Form factor","value":"Mid tower"},{"label":"Motherboard support","value":"ATX, Micro-ATX, Mini-ITX"},{"label":"Front panel","value":"Mesh"},{"label":"Expansion slots","value":"7"}]'::jsonb, false, 10, 3
    ),
    (
      'KH-SEED-MOUSE-001', 'Logitech G102 LIGHTSYNC Wired Gaming Mouse', 'khodiyar-seed-logitech-g102-lightsync-mouse', 'accessories', 'Logitech',
      1495.00, 1995.00, 25, '/images/products/mouse.jpg', 'Wired USB · 8000 DPI · 6 programmable buttons',
      'Lightweight wired gaming mouse with adjustable sensitivity, six programmable buttons and customizable LIGHTSYNC lighting.',
      '2 years', '[{"label":"Connection","value":"Wired USB"},{"label":"Sensor","value":"Optical, up to 8000 DPI"},{"label":"Buttons","value":"6 programmable"},{"label":"Lighting","value":"LIGHTSYNC RGB"}]'::jsonb, false, 18, 5
    ),
    (
      'KH-SEED-HEADSET-001', 'HyperX Cloud Stinger 2 Core Wired Gaming Headset', 'khodiyar-seed-hyperx-cloud-stinger-2-core-headset', 'accessories', 'HyperX',
      2990.00, 3490.00, 14, '/images/products/headset.jpg', 'Wired 3.5mm · over-ear · swivel-to-mute microphone',
      'Comfortable wired over-ear headset with clear stereo audio, a noise-reducing boom microphone and convenient swivel mute.',
      '2 years', '[{"label":"Connection","value":"3.5 mm wired"},{"label":"Fit","value":"Over-ear"},{"label":"Microphone","value":"Swivel-to-mute boom"},{"label":"Audio","value":"Stereo"}]'::jsonb, false, 11, 3
    )
)
,
inserted_products as (
  insert into public.products (
    sku, name, slug, category_id, brand, price, mrp, discount_percent,
    image, short_specs, description, warranty, specifications, is_featured, is_active
  )
  select
    s.sku, s.name, s.slug, c.id, s.brand, s.price, s.mrp, s.discount_percent,
    s.image, s.short_specs, s.description, s.warranty, s.specifications, s.is_featured, true
  from seed_products s
  join public.categories c on c.slug = s.category_slug and c.is_active = true
  where not exists (
    select 1 from public.products p where p.sku = s.sku or p.slug = s.slug
  )
  on conflict do nothing
  returning id, sku
)
insert into public.inventory (product_id, stock_quantity, low_stock_threshold)
select p.id, s.stock_quantity, s.low_stock_threshold
from inserted_products p
join seed_products s on s.sku = p.sku
on conflict (product_id) do nothing;

commit;
