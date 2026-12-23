UPDATE "product_prices" AS price
SET "startsAt" = timezone('UTC', CURRENT_TIMESTAMP) - INTERVAL '1 minute'
FROM "products" AS product
WHERE product."id" = price."productId"
  AND product."sku" LIKE 'DEMO-%'
  AND price."active" = true;
