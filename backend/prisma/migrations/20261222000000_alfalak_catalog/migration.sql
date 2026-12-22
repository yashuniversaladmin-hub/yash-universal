WITH seed(slug, sort_order) AS (
  VALUES
    ('dairy-eggs', 1),
    ('bakery', 2),
    ('fruits-veg', 3),
    ('pantry', 4),
    ('beverages', 5),
    ('household', 6),
    ('electronics', 7),
    ('fashion', 8),
    ('groceries', 9)
)
INSERT INTO "categories" ("id", "slug", "active", "sortOrder", "parentId", "updatedAt")
SELECT md5('category:' || seed.slug)::uuid, seed.slug, true, seed.sort_order, NULL, CURRENT_TIMESTAMP
FROM seed
ON CONFLICT ("slug") DO NOTHING;

WITH seed(slug, locale, name) AS (
  VALUES
    ('dairy-eggs', 'EN', 'Dairy & Eggs'),
    ('dairy-eggs', 'AR', 'الألبان والبيض'),
    ('bakery', 'EN', 'Bakery'),
    ('bakery', 'AR', 'المخبوزات'),
    ('fruits-veg', 'EN', 'Fruits & Vegetables'),
    ('fruits-veg', 'AR', 'الفواكه والخضروات'),
    ('pantry', 'EN', 'Pantry & Honey'),
    ('pantry', 'AR', 'المؤونة والعسل'),
    ('beverages', 'EN', 'Beverages'),
    ('beverages', 'AR', 'المشروبات'),
    ('household', 'EN', 'Daily Essentials'),
    ('household', 'AR', 'الاحتياجات اليومية'),
    ('electronics', 'EN', 'Electronics'),
    ('electronics', 'AR', 'الإلكترونيات'),
    ('fashion', 'EN', 'Fashion'),
    ('fashion', 'AR', 'الأزياء'),
    ('groceries', 'EN', 'Dates & Groceries'),
    ('groceries', 'AR', 'التمور والبقالة')
)
INSERT INTO "category_translations" ("id", "categoryId", "locale", "name")
SELECT md5('category-translation:' || category."slug" || ':' || seed.locale)::uuid,
       category."id",
       seed.locale::"Locale",
       seed.name
FROM seed
JOIN "categories" AS category ON category."slug" = seed.slug
ON CONFLICT ("categoryId", "locale") DO NOTHING;

INSERT INTO "warehouses" ("id", "code", "name", "active", "updatedAt")
VALUES (md5('warehouse:YU-CENTRAL-ABHA')::uuid, 'YU-CENTRAL-ABHA', 'Central Warehouse — Abha', true, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;

WITH seed(sku, barcode, category_slug, unit, price, stock, name_en, name_ar, description_en, description_ar, image_url) AS (
  VALUES
    ('YU-DRY-101', '6281000010101', 'dairy-eggs', '2 L Bottle', 11.50, 48, 'Almarai Fresh Full Fat Milk 2L', 'حليب المراعي طازج كامل الدسم ٢ لتر', '100% pure fresh cow milk, chilled and stored in our central Abha warehouse.', 'حليب أبقار طازج ١٠٠٪ محفوظ مبرداً في مستودعنا المركزي بأبها.', NULL),
    ('YU-BAK-204', '6281000020402', 'bakery', '1 Pack', 3.00, 6, 'Fresh Arabic Khobz Pack (6 pcs)', 'خبز عربي طازج (٦ حبات)', 'Baked daily every morning for soft texture and authentic taste.', 'مخبوز يومياً كل صباح لقوام طري وطعم أصيل.', NULL),
    ('YU-PRD-309', '6281000030903', 'pantry', '500 g Jar', 145.00, 14, 'Abha Mountain Sidr Honey 500g', 'عسل سدر جبال أبها ٥٠٠ جم', 'Pure Asir highlands Sidr honey, batch-tested and sealed.', 'عسل سدر نقي من مرتفعات عسير، مفحوص ومختوم.', NULL),
    ('YU-FRT-412', '6281000041204', 'fruits-veg', '1 kg', 8.75, 0, 'Fresh Red Apples (Weighted)', 'تفاح أحمر طازج (بالوزن)', 'Crisp red apples packed by exact weight at our central warehouse.', 'تفاح أحمر مقرمش يوزن بدقة في مستودعنا المركزي.', NULL),
    ('YU-FRT-413', '6281000041305', 'fruits-veg', '1 kg', 9.25, 32, 'Fresh Gala Apples (Substitute)', 'تفاح جالا طازج (بديل مقترح)', 'Sweet Gala apples, recommended substitute when Red Apples are out of stock.', 'تفاح جالا حلو، بديل موصى به عند نفاد التفاح الأحمر.', NULL),
    ('YU-BEV-501', '6281000050106', 'beverages', 'Case of 24', 16.00, 120, 'Berain Bottled Water 24x330ml', 'مياه بيرين ٢٤×٣٣٠ مل', 'Balanced natural drinking water in convenient 330ml bottles.', 'مياه شرب طبيعية متوازنة في عبوات ٣٣٠ مل.', NULL),
    ('ALF-ELC-101', 'YU-INT-ELC-101', 'electronics', '1 Pair', 149.00, 25, 'Wireless Earbuds Pro', 'سماعات أذن لاسلكية برو', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=80'),
    ('ALF-ELC-102', 'YU-INT-ELC-102', 'electronics', '1 Piece', 229.00, 18, 'Smart Watch Series 8', 'ساعة ذكية سيريس 8', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80'),
    ('ALF-FAS-201', 'YU-INT-FAS-201', 'fashion', '1 Piece', 59.00, 60, 'Premium Cotton T-Shirt', 'قميص قطني فاخر', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80'),
    ('ALF-GRC-301', 'YU-INT-GRC-301', 'groceries', '1 kg Pack', 35.00, 40, 'Arabian Dates 1kg', 'تمور عربية ١ كجم', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.', 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=700&q=80')
)
INSERT INTO "products" ("id", "sku", "barcode", "unit", "imageUrl", "vatClass", "vatRate", "active", "categoryId", "updatedAt")
SELECT md5('product:' || seed.sku)::uuid,
       seed.sku,
       seed.barcode,
       seed.unit,
       seed.image_url,
       'STANDARD'::"VatClass",
       15,
       true,
       category."id",
       CURRENT_TIMESTAMP
FROM seed
JOIN "categories" AS category ON category."slug" = seed.category_slug
ON CONFLICT ("sku") DO NOTHING;

WITH seed(sku, locale, name, description) AS (
  VALUES
    ('YU-DRY-101', 'EN', 'Almarai Fresh Full Fat Milk 2L', '100% pure fresh cow milk, chilled and stored in our central Abha warehouse.'),
    ('YU-DRY-101', 'AR', 'حليب المراعي طازج كامل الدسم ٢ لتر', 'حليب أبقار طازج ١٠٠٪ محفوظ مبرداً في مستودعنا المركزي بأبها.'),
    ('YU-BAK-204', 'EN', 'Fresh Arabic Khobz Pack (6 pcs)', 'Baked daily every morning for soft texture and authentic taste.'),
    ('YU-BAK-204', 'AR', 'خبز عربي طازج (٦ حبات)', 'مخبوز يومياً كل صباح لقوام طري وطعم أصيل.'),
    ('YU-PRD-309', 'EN', 'Abha Mountain Sidr Honey 500g', 'Pure Asir highlands Sidr honey, batch-tested and sealed.'),
    ('YU-PRD-309', 'AR', 'عسل سدر جبال أبها ٥٠٠ جم', 'عسل سدر نقي من مرتفعات عسير، مفحوص ومختوم.'),
    ('YU-FRT-412', 'EN', 'Fresh Red Apples (Weighted)', 'Crisp red apples packed by exact weight at our central warehouse.'),
    ('YU-FRT-412', 'AR', 'تفاح أحمر طازج (بالوزن)', 'تفاح أحمر مقرمش يوزن بدقة في مستودعنا المركزي.'),
    ('YU-FRT-413', 'EN', 'Fresh Gala Apples (Substitute)', 'Sweet Gala apples, recommended substitute when Red Apples are out of stock.'),
    ('YU-FRT-413', 'AR', 'تفاح جالا طازج (بديل مقترح)', 'تفاح جالا حلو، بديل موصى به عند نفاد التفاح الأحمر.'),
    ('YU-BEV-501', 'EN', 'Berain Bottled Water 24x330ml', 'Balanced natural drinking water in convenient 330ml bottles.'),
    ('YU-BEV-501', 'AR', 'مياه بيرين ٢٤×٣٣٠ مل', 'مياه شرب طبيعية متوازنة في عبوات ٣٣٠ مل.'),
    ('ALF-ELC-101', 'EN', 'Wireless Earbuds Pro', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.'),
    ('ALF-ELC-101', 'AR', 'سماعات أذن لاسلكية برو', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.'),
    ('ALF-ELC-102', 'EN', 'Smart Watch Series 8', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.'),
    ('ALF-ELC-102', 'AR', 'ساعة ذكية سيريس 8', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.'),
    ('ALF-FAS-201', 'EN', 'Premium Cotton T-Shirt', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.'),
    ('ALF-FAS-201', 'AR', 'قميص قطني فاخر', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.'),
    ('ALF-GRC-301', 'EN', 'Arabian Dates 1kg', 'Marketplace sample product; supplier barcode and warehouse location were not provided in the source.'),
    ('ALF-GRC-301', 'AR', 'تمور عربية ١ كجم', 'منتج تجريبي من السوق؛ لم يوفر المصدر رمز المورد أو موقع التخزين.')
)
INSERT INTO "product_translations" ("id", "productId", "locale", "name", "description")
SELECT md5('product-translation:' || product."sku" || ':' || seed.locale)::uuid,
       product."id",
       seed.locale::"Locale",
       seed.name,
       seed.description
FROM seed
JOIN "products" AS product ON product."sku" = seed.sku
ON CONFLICT ("productId", "locale") DO NOTHING;

WITH seed(sku, amount) AS (
  VALUES
    ('YU-DRY-101', 11.50),
    ('YU-BAK-204', 3.00),
    ('YU-PRD-309', 145.00),
    ('YU-FRT-412', 8.75),
    ('YU-FRT-413', 9.25),
    ('YU-BEV-501', 16.00),
    ('ALF-ELC-101', 149.00),
    ('ALF-ELC-102', 229.00),
    ('ALF-FAS-201', 59.00),
    ('ALF-GRC-301', 35.00)
)
INSERT INTO "product_prices" ("id", "productId", "amount", "currency", "startsAt", "active", "createdAt")
SELECT md5('price:' || product."sku")::uuid,
       product."id",
       seed.amount,
       'SAR',
       CURRENT_TIMESTAMP,
       true,
       CURRENT_TIMESTAMP
FROM seed
JOIN "products" AS product ON product."sku" = seed.sku
WHERE NOT EXISTS (
  SELECT 1 FROM "product_prices" AS existing
  WHERE existing."productId" = product."id" AND existing."active" = true
)
ON CONFLICT ("id") DO NOTHING;

WITH seed(sku, stock) AS (
  VALUES
    ('YU-DRY-101', 48),
    ('YU-BAK-204', 6),
    ('YU-PRD-309', 14),
    ('YU-FRT-412', 0),
    ('YU-FRT-413', 32),
    ('YU-BEV-501', 120),
    ('ALF-ELC-101', 25),
    ('ALF-ELC-102', 18),
    ('ALF-FAS-201', 60),
    ('ALF-GRC-301', 40)
)
INSERT INTO "inventory" ("id", "productId", "warehouseId", "onHand", "reserved", "damaged", "updatedAt")
SELECT md5('inventory:' || product."sku")::uuid,
       product."id",
       warehouse."id",
       seed.stock,
       0,
       0,
       CURRENT_TIMESTAMP
FROM seed
JOIN "products" AS product ON product."sku" = seed.sku
JOIN "warehouses" AS warehouse ON warehouse."code" = 'YU-CENTRAL-ABHA'
ON CONFLICT ("productId", "warehouseId") DO NOTHING;
