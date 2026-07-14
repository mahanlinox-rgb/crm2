import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const BACKUP_PATH = path.join(DATA_DIR, 'backup.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3001;

  app.use(express.json({ limit: '50mb' }));

  // ─── API: Add Property via OCR ───
  app.post('/api/properties', (req, res) => {
    try {
      let data: { properties: any[]; customers: any[]; visits: any[] } = { properties: [], customers: [], visits: [] };
      if (fs.existsSync(BACKUP_PATH)) {
        data = JSON.parse(fs.readFileSync(BACKUP_PATH, 'utf-8'));
      }
      const prop = {
        ...req.body,
        id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        images: req.body.images ?? [],
        priceHistory: req.body.priceHistory ?? [],
        visitCount: req.body.visitCount ?? 0,
      };
      data.properties.push(prop);
      fs.writeFileSync(BACKUP_PATH, JSON.stringify(data, null, 2), 'utf-8');
      res.json({ success: true, id: prop.id });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── API: Add Customer via OCR ───
  app.post('/api/customers', (req, res) => {
    try {
      let data: { properties: any[]; customers: any[]; visits: any[] } = { properties: [], customers: [], visits: [] };
      if (fs.existsSync(BACKUP_PATH)) {
        data = JSON.parse(fs.readFileSync(BACKUP_PATH, 'utf-8'));
      }
      const cust = {
        ...req.body,
        id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
        createdAt: new Date().toISOString(),
        contactCount: 0,
      };
      data.customers.push(cust);
      fs.writeFileSync(BACKUP_PATH, JSON.stringify(data, null, 2), 'utf-8');
      res.json({ success: true, id: cust.id });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ─── Sync/Backup API ───
  app.post('/api/sync', (req, res) => {
    try {
      fs.writeFileSync(BACKUP_PATH, JSON.stringify(req.body, null, 2), 'utf-8');
      res.json({ success: true, backedUpAt: new Date().toISOString(), recordCount: { properties: req.body.properties?.length || 0, customers: req.body.customers?.length || 0 } });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get('/api/sync', (_req, res) => {
    try {
      if (fs.existsSync(BACKUP_PATH)) res.json(JSON.parse(fs.readFileSync(BACKUP_PATH, 'utf-8')));
      else res.json({ properties: [], customers: [], visits: [] });
    } catch { res.status(500).json({ error: 'خطا در خواندن بکاپ' }); }
  });

  // ─── Ad Generator (محلی، بدون API خارجی) ───
  app.post('/api/generate-ad', (req, res) => {
    try {
      const { property } = req.body;
      if (!property) return res.status(400).json({ error: 'اطلاعات ملک ارسال نشده' });

      // تابع تولید متن آگهی محلی
      const dealLabel = property.dealType === 'SALE' ? '💰 فروش' : '🔑 رهن و اجاره';
      const lines: string[] = [];
      lines.push(`🏡 ${property.title || 'ملک'} — ${dealLabel}`);
      lines.push(`━━━━━━━━━━━━━━━━━`);
      lines.push(`📍 **محله:** ${property.neighborhood || '---'}`);
      lines.push(`📐 **متراژ:** ${property.area || '---'} متر مربع`);
      if (property.bedrooms) lines.push(`🛏 **تعداد خواب:** ${property.bedrooms}`);
      if (property.dealType === 'SALE') {
        lines.push(`💵 **قیمت:** ${property.price ? property.price.toLocaleString() + ' تومان' : 'توافقی'}`);
      } else {
        lines.push(`🔐 **ودیعه:** ${property.deposit ? property.deposit.toLocaleString() + ' تومان' : '---'}`);
        lines.push(`📆 **اجاره ماهیانه:** ${property.monthlyRent ? property.monthlyRent.toLocaleString() + ' تومان' : '---'}`);
      }
      if (property.features?.length) lines.push(`✨ **امکانات:** ${property.features.join(' - ')}`);
      if (property.description) lines.push(`📝 **توضیحات:** ${property.description}`);
      lines.push(`━━━━━━━━━━━━━━━━━`);
      lines.push(`📞 **تماس با مشاور:** ${property.ownerPhone || '---'}`);
      lines.push(`━━━━━━━━━━━━━━━━━`);
      lines.push(`کد فایل: ${property.code || '---'}`);
      lines.push('');
      lines.push(`🌐 قابل انتشار در: دیوار، شیپور، تلگرام`);

      res.json({ text: lines.join('\n') });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'خطا در تولید متن' });
    }
  });

  // ─── Serve ───
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
    } else {
      app.get('*', (_req, res) => res.status(200).json({ message: 'سرور فعال است. برای مشاهده UI: npm run dev' }));
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 CRM2 Server running on http://localhost:${PORT}`);
  });
}

startServer();
