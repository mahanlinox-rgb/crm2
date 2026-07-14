import { Property, DealType } from '../types';
import { toPersianNum } from './persianCalendar';

export function printPropertyPdf(prop: Property) {
  const win = window.open('', '_blank');
  if (!win) return;

  const featureNames: Record<string, string> = {
    PARKING: 'پارکینگ', ELEVATOR: 'آسانسور', WAREHOUSE: 'انباری', BALCONY: 'بالکن',
    POOL: 'استخر', AIR_CONDITION: 'کولر گازی', BUILT_IN: 'درب کابینت', FULL_KITCHEN: 'آشپزخانه کامل',
    INTERCOM: 'آیفون تصویری', SECURITY: 'درب ضدسرقت', ROOF_GARDEN: 'بام باغ',
  };

  win.document.write(`
    <!DOCTYPE html>
    <html dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>${prop.title} - برگه مشخصات ملک</title>
      <link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" rel="stylesheet">
      <style>
        @page { margin: 2cm; size: A4; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Vazirmatn', sans-serif; color: #1e293b; line-height: 1.8; padding: 40px; }
        .header { text-align: center; border-bottom: 3px solid #f59e0b; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { font-size: 24px; color: #1e40af; }
        .header .badge { display: inline-block; background: #f59e0b; color: white; padding: 4px 16px; border-radius: 20px; font-size: 12px; margin-top: 8px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 30px; }
        .field { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; }
        .field .label { font-size: 11px; color: #94a3b8; }
        .field .value { font-size: 16px; font-weight: 700; color: #1e293b; }
        .full { grid-column: 1 / -1; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e2e8f0; text-align: center; font-size: 14px; }
        .footer .phone { font-size: 18px; font-weight: 900; color: #1e40af; direction: ltr; }
        .features { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .features span { background: #f1f5f9; padding: 4px 12px; border-radius: 6px; font-size: 12px; }
        .title { font-size: 18px; font-weight: 900; margin-bottom: 15px; color: #1e40af; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${prop.title}</h1>
        <span class="badge">${prop.dealType === DealType.Sale ? '✨ فروش' : '🏠 رهن و اجاره'}</span>
      </div>

      <div class="grid">
        <div class="field"><div class="label">📍 محله</div><div class="value">${prop.neighborhood}</div></div>
        <div class="field"><div class="label">📐 متراژ</div><div class="value">${prop.area} مترمربع</div></div>
        <div class="field"><div class="label">🛏️ تعداد خواب</div><div class="value">${prop.bedrooms}</div></div>
        <div class="field"><div class="label">🏢 طبقه</div><div class="value">${prop.floor !== undefined ? prop.floor + (prop.totalFloors ? ' از ' + prop.totalFloors : '') : '---'}</div></div>
        <div class="field"><div class="label">📅 سال ساخت</div><div class="value">${prop.yearBuilt || '---'}</div></div>
        <div class="field"><div class="label">🏷️ نوع ملک</div><div class="value">${prop.propertyType}</div></div>
        ${prop.price ? `<div class="field"><div class="label">💰 قیمت فروش</div><div class="value">${Math.round(prop.price / 1000000).toLocaleString('fa-IR')} میلیون تومان</div></div>` : ''}
        ${prop.deposit ? `<div class="field"><div class="label">💰 ودیعه</div><div class="value">${Math.round(prop.deposit / 1000000).toLocaleString('fa-IR')} میلیون تومان</div></div>` : ''}
        ${prop.monthlyRent ? `<div class="field"><div class="label">💰 اجاره ماهانه</div><div class="value">${Math.round(prop.monthlyRent / 100000).toLocaleString('fa-IR')} هزار تومان</div></div>` : ''}
        <div class="field full"><div class="label">📝 توضیحات</div><div class="value">${prop.description || '---'}</div></div>
        <div class="field full">
          <div class="label">⭐ امکانات</div>
          <div class="features">${prop.features.length ? prop.features.map(f => '<span>' + (featureNames[f] || f) + '</span>').join('') : '<span style="color:#94a3b8;font-size:12px">---</span>'}</div>
        </div>
      </div>

      <div class="footer">
        <div style="margin-bottom: 5px; color: #64748b;">مشاور املاک</div>
        <div class="phone">${prop.ownerName} | ${prop.ownerPhone}</div>
        <div style="margin-top: 15px; font-size: 10px; color: #94a3b8;">CRM2 - سامانه مدیریت هوشمند املاک</div>
      </div>
    </body>
    </html>
  `);

  win.document.close();
  setTimeout(() => win.print(), 500);
}
