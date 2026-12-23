WITH targets(slug, target_count, sort_order, name_en, name_ar, base_price) AS (
  VALUES
    ('dairy-eggs', 42, 1, 'Dairy & Eggs', 'الألبان والبيض', 4.00::numeric),
    ('bakery', 28, 2, 'Bakery', 'المخبوزات', 2.50::numeric),
    ('fruits-veg', 64, 3, 'Fruits & Vegetables', 'الفواكه والخضروات', 3.00::numeric),
    ('pantry', 85, 4, 'Pantry & Honey', 'المؤونة والعسل', 5.00::numeric),
    ('beverages', 51, 5, 'Beverages', 'المشروبات', 1.00::numeric),
    ('household', 73, 6, 'Daily Essentials', 'الاحتياجات اليومية', 3.00::numeric),
    ('electronics', 2, 7, 'Electronics', 'الإلكترونيات', 39.00::numeric),
    ('fashion', 1, 8, 'Fashion', 'الأزياء', 15.00::numeric),
    ('groceries', 1, 9, 'Dates & Groceries', 'التمور والبقالة', 5.00::numeric)
),
demo_items AS (
  SELECT
    category."id" AS category_id,
    target.slug AS category_slug,
    target.sort_order,
    target.name_en,
    target.name_ar,
    generated.item_number,
    'DEMO-' || upper(replace(target.slug, '-', '')) || '-' || lpad(generated.item_number::text, 3, '0') AS sku,
    '990' || lpad(target.sort_order::text, 2, '0') || lpad(generated.item_number::text, 6, '0') AS barcode,
    round(target.base_price + (((generated.item_number * 37 + target.sort_order * 19) % 499)::numeric / 100), 2) AS price,
    1 + ((generated.item_number * 17 + target.sort_order) % 120) AS stock
  FROM targets AS target
  JOIN "categories" AS category ON category."slug" = target.slug AND category."active" = true
  CROSS JOIN LATERAL generate_series(
    1,
    greatest(
      target.target_count - (
        SELECT count(*)
        FROM "products" AS existing
        WHERE existing."categoryId" = category."id" AND existing."active" = true
      ),
      0
    )
  ) AS generated(item_number)
),
inserted_products AS (
  INSERT INTO "products" (
    "id", "sku", "barcode", "unit", "vatClass", "vatRate", "active", "categoryId", "updatedAt"
  )
  SELECT
    md5('demo-product:' || item.sku)::uuid,
    item.sku,
    item.barcode,
    '1 Demo Item',
    'STANDARD'::"VatClass",
    15,
    true,
    item.category_id,
    CURRENT_TIMESTAMP
  FROM demo_items AS item
  ON CONFLICT ("sku") DO NOTHING
  RETURNING "id", "sku"
),
new_items AS (
  SELECT
    product."id",
    item.category_slug,
    item.name_en,
    item.name_ar,
    item.item_number,
    item.sku,
    item.price,
    item.stock
  FROM inserted_products AS product
  JOIN demo_items AS item ON item.sku = product."sku"
),
inserted_translations AS (
  INSERT INTO "product_translations" ("id", "productId", "locale", "name", "description")
  SELECT
    md5('demo-product-translation:' || item.sku || ':' || translation.locale::text)::uuid,
    item."id",
    translation.locale,
    translation.name,
    'Illustrative demo catalog item. Replace with verified product information before launch.'
  FROM new_items AS item
  CROSS JOIN LATERAL (
    VALUES
      ('EN'::"Locale", 'Demo ' || item.name_en || ' Item ' || lpad(item.item_number::text, 2, '0')),
      ('AR'::"Locale", 'منتج تجريبي - ' || item.name_ar || ' ' || lpad(item.item_number::text, 2, '0'))
  ) AS translation(locale, name)
  ON CONFLICT ("productId", "locale") DO NOTHING
  RETURNING "productId"
),
inserted_prices AS (
  INSERT INTO "product_prices" (
    "id", "productId", "amount", "currency", "startsAt", "active", "createdAt"
  )
  SELECT
    md5('demo-price:' || item.sku)::uuid,
    item."id",
    item.price,
    'SAR',
    CURRENT_TIMESTAMP,
    true,
    CURRENT_TIMESTAMP
  FROM new_items AS item
  ON CONFLICT ("id") DO NOTHING
  RETURNING "productId"
)
INSERT INTO "inventory" ("id", "productId", "warehouseId", "onHand", "reserved", "damaged", "updatedAt")
SELECT
  md5('demo-inventory:' || item.sku)::uuid,
  item."id",
  warehouse."id",
  item.stock,
  0,
  0,
  CURRENT_TIMESTAMP
FROM new_items AS item
CROSS JOIN "warehouses" AS warehouse
WHERE warehouse."code" = 'YU-CENTRAL-ABHA'
ON CONFLICT ("productId", "warehouseId") DO NOTHING;
