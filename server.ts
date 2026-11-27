import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VAT_RATE = 0.2;

interface ProductVariation {
  id: number;
  attributes: Array<{ name: string; value: string }>;
  pricePenceExVat: number;
  inStock: boolean;
}

interface CatalogProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  pricePenceExVat: number;
  minPricePenceExVat: number;
  maxPricePenceExVat: number;
  inStock: boolean;
  stockText: string;
  categories: string[];
  shortDescription: string;
  description: string;
  attributes: Array<{ name: string; terms: string[] }>;
  variations: ProductVariation[];
  image: string;
}

const productsPath = path.join(__dirname, 'src', 'data', 'products.json');
const catalogProducts: CatalogProduct[] = JSON.parse(
  fs.readFileSync(productsPath, 'utf8'),
);

function findProductAndPrice(productId: number, variationId?: number) {
  const product = catalogProducts.find((p) => p.id === productId);
  if (!product) return null;
  if (variationId) {
    const variation = product.variations.find((v) => v.id === variationId);
    if (variation) {
      return {
        product,
        variation,
        unitPenceExVat: variation.pricePenceExVat,
        inStock: variation.inStock,
      };
    }
  }
  return {
    product,
    variation: null,
    unitPenceExVat: product.pricePenceExVat,
    inStock: product.inStock,
  };
}

function isEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isTimberProduct(categories: string[]): boolean {
  return categories.some((c) =>
    ['Decking', 'Dimensional Timber', 'Cladding', 'Timber Screening', 'Brazilian Slate'].includes(c),
  );
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  // Verified WooCommerce catalogue endpoint with explicit VAT metadata
  app.get('/api/products', (_req, res) => {
    res.json({
      currency: 'GBP',
      vatRate: VAT_RATE,
      pricesIncludeTax: false,
      products: catalogProducts,
    });
  });

  // SYSTEM A: Installation Enquiry (strictly separate from product/supply)
  app.post('/api/enquiry/installation', (req, res) => {
    const body = req.body ?? {};
    if (body.website && String(body.website).trim() !== '') {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const postcode = String(body.postcode || '').trim();
    const propertySector = String(body.propertySector || '').trim();
    const projectType = String(body.projectType || '').trim();
    const description = String(body.description || '').trim();

    if (!name || !isEmailValid(email) || !phone || !postcode || !propertySector || !projectType || !description) {
      return res.status(400).json({
        error: 'Please complete all required installation enquiry fields, including a valid email address and property postcode.',
      });
    }

    const reference = `INST-${Date.now().toString(36).toUpperCase()}`;
    return res.status(201).json({
      ok: true,
      reference,
      routeTo: 'andi@manchesterdeck.co.uk',
      receivedAt: new Date().toISOString(),
      message:
        'Your installation enquiry has been logged with our design and installation desk. Please note site surveys are subject to project scope and location confirmation.',
    });
  });

  // SYSTEM B: Product / Supply Enquiry (strictly separate from installation)
  app.post('/api/enquiry/product', (req, res) => {
    const body = req.body ?? {};
    if (body.website && String(body.website).trim() !== '') {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const materialRequired = String(body.materialRequired || '').trim();
    const quantity = String(body.quantity || '').trim();
    const postcode = String(body.postcode || '').trim();
    const fulfilment = String(body.fulfilment || '').trim();

    if (!name || !isEmailValid(email) || !phone || !materialRequired || !quantity || !postcode || !fulfilment) {
      return res.status(400).json({
        error: 'Please complete all required product supply fields, including quantity, delivery postcode, and collection or delivery preference.',
      });
    }

    const reference = `SUP-${Date.now().toString(36).toUpperCase()}`;
    return res.status(201).json({
      ok: true,
      reference,
      routeTo: 'andi@manchesterdeck.co.uk',
      receivedAt: new Date().toISOString(),
      message:
        'Your timber and materials enquiry has been recorded. Our Stockport yard and supply team typically respond to email enquiries within one to two hours during working hours.',
    });
  });

  // WooCommerce Quote List submission (materials/supply only)
  app.post('/api/quote-list', (req, res) => {
    const body = req.body ?? {};
    if (body.website && String(body.website).trim() !== '') {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const postcode = String(body.postcode || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!name || !isEmailValid(email) || !postcode || items.length === 0) {
      return res.status(400).json({
        error: 'Please include at least one product in your quote list along with your name, valid email, and postcode.',
      });
    }

    let subtotalExVatPence = 0;
    const verifiedItems: Array<{ name: string; qty: number; exVatPence: number; incVatPence: number }> = [];

    for (const item of items) {
      const resolved = findProductAndPrice(Number(item.productId), item.variationId ? Number(item.variationId) : undefined);
      const qty = Math.max(1, Math.min(999, Number(item.quantity) || 1));
      if (!resolved) {
        return res.status(400).json({ error: 'One or more products in your quote list could not be verified.' });
      }
      const lineExVat = resolved.unitPenceExVat * qty;
      subtotalExVatPence += lineExVat;
      verifiedItems.push({
        name: resolved.product.name,
        qty,
        exVatPence: lineExVat,
        incVatPence: Math.round(lineExVat * (1 + VAT_RATE)),
      });
    }

    const vatPence = Math.round(subtotalExVatPence * VAT_RATE);
    const totalIncVatPence = subtotalExVatPence + vatPence;
    const reference = `QT-${Date.now().toString(36).toUpperCase()}`;

    return res.status(201).json({
      ok: true,
      reference,
      subtotalExVatPence,
      vatPence,
      totalIncVatPence,
      items: verifiedItems,
      message: 'Your product quote list has been prepared with both ex-VAT and 20% VAT-inclusive figures.',
    });
  });

  // Authoritative Shopping Basket Checkout calculation & submission
  app.post('/api/checkout', (req, res) => {
    const body = req.body ?? {};
    const customer = body.customer ?? {};
    const deliveryZone = String(body.deliveryZone || 'uk_mainland');
    const items = Array.isArray(body.items) ? body.items : [];

    const name = String(customer.name || '').trim();
    const email = String(customer.email || '').trim();
    const phone = String(customer.phone || '').trim();
    const address = String(customer.address || '').trim();
    const postcode = String(customer.postcode || '').trim();

    if (!name || !isEmailValid(email) || !phone || !postcode || (deliveryZone !== 'collection_stockport' && !address)) {
      return res.status(400).json({
        error: 'Please enter valid customer contact details, postcode, and delivery address (required for courier/timber delivery).',
      });
    }
    if (items.length === 0) {
      return res.status(400).json({ error: 'Your basket is empty.' });
    }

    let goodsExVatPence = 0;
    let hasTimberOrBulk = false;

    for (const item of items) {
      const resolved = findProductAndPrice(Number(item.productId), item.variationId ? Number(item.variationId) : undefined);
      const qty = Math.max(1, Math.min(999, Number(item.quantity) || 1));
      if (!resolved) {
        return res.status(400).json({ error: 'Unrecognised product in basket.' });
      }
      if (!resolved.inStock) {
        return res.status(400).json({ error: `${resolved.product.name} is currently out of stock.` });
      }
      if (isTimberProduct(resolved.product.categories)) {
        hasTimberOrBulk = true;
      }
      goodsExVatPence += resolved.unitPenceExVat * qty;
    }

    const goodsVatPence = Math.round(goodsExVatPence * VAT_RATE);
    const goodsIncVatPence = goodsExVatPence + goodsVatPence;

    let deliveryIncVatPence = 0;
    let deliveryDescription = '';

    if (deliveryZone === 'collection_stockport') {
      deliveryIncVatPence = 0;
      deliveryDescription = 'Collection by prior arrangement — Unit 14, Swifts Yard, Stockport SK4 1BJ';
    } else if (hasTimberOrBulk) {
      if (deliveryZone === 'south_manchester_timber' && goodsIncVatPence >= 45000) {
        deliveryIncVatPence = 0;
        deliveryDescription = 'Free South Manchester timber delivery (orders over £450 inc VAT)';
      } else {
        deliveryIncVatPence = 0;
        deliveryDescription = 'Timber haulage / Sprinter delivery quoted by length, weight & distance before dispatch';
      }
    } else {
      // Fixings & deck care via DPD
      if (goodsIncVatPence >= 28000) {
        deliveryIncVatPence = 0;
        deliveryDescription = 'Free DPD Next-Day UK delivery (orders over £280 inc VAT)';
      } else if (deliveryZone === 'highlands_non_mainland') {
        deliveryIncVatPence = 1500;
        deliveryDescription = 'DPD delivery outside UK mainland / Scottish Highlands (£15.00 inc VAT)';
      } else {
        deliveryIncVatPence = 960;
        deliveryDescription = 'DPD Next-Day UK mainland delivery (£9.60 inc VAT)';
      }
    }

    const deliveryExVatPence = Math.round(deliveryIncVatPence / (1 + VAT_RATE));
    const deliveryVatPence = deliveryIncVatPence - deliveryExVatPence;
    const totalExVatPence = goodsExVatPence + deliveryExVatPence;
    const totalVatPence = goodsVatPence + deliveryVatPence;
    const totalIncVatPence = goodsIncVatPence + deliveryIncVatPence;

    const orderRef = `ORD-${Date.now().toString(36).toUpperCase()}`;

    return res.status(201).json({
      ok: true,
      orderRef,
      requiresTimberFreightQuote: hasTimberOrBulk && deliveryZone !== 'collection_stockport' && !(deliveryZone === 'south_manchester_timber' && goodsIncVatPence >= 45000),
      deliveryDescription,
      summary: {
        goodsExVatPence,
        goodsVatPence,
        goodsIncVatPence,
        deliveryExVatPence,
        deliveryVatPence,
        deliveryIncVatPence,
        totalExVatPence,
        totalVatPence,
        totalIncVatPence,
      },
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Manchester Deck Co server listening on http://localhost:${PORT}`);
  });
}

startServer();
