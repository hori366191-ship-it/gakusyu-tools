// 観測スナップショット：刻印テキストの整形（純粋関数）と、ブラウザでの PNG 合成。
// 純粋関数は Node のテストからそのまま呼べるようにしてある。

const AU_KM = 149597870.7;
const CREDIT = '星巡り — 幻想太陽系';
const FALLBACK_DISTANCE = '太陽系俯瞰';

function pad2(value) {
  return String(value).padStart(2, '0');
}

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function formatKmGrouped(km) {
  return Math.round(km).toLocaleString('en-US');
}

// 距離を読みやすい日本語表記へ。範囲ごとに単位を切り替える。
export function formatDistanceLabel(distanceAU, distanceKm) {
  const au = isValidNumber(distanceAU) ? distanceAU : null;
  const km = isValidNumber(distanceKm) ? distanceKm : (au === null ? null : au * AU_KM);
  if (au === null && km === null) return FALLBACK_DISTANCE;

  if (au !== null && au >= 0.05) {
    const kmForOku = km === null ? au * AU_KM : km;
    const auText = au >= 10 ? au.toFixed(1) : au.toFixed(2);
    const okuText = (kmForOku / 1e8).toFixed(2);
    return `約 ${auText} AU（${okuText} 億 km）`;
  }

  if (km === null) return FALLBACK_DISTANCE;
  if (km < 1e4) return `約 ${formatKmGrouped(km)} km`;
  if (km < 1e6) return `約 ${(km / 1e4).toFixed(1)} 万 km`;
  return `約 ${Math.round(km / 1e4)} 万 km`;
}

function headingFor(meta) {
  const title = meta.title || '';
  const en = meta.en || '';
  switch (meta.mode) {
    case 'overview':
      return '太陽系（真上ビュー）';
    case 'geocentric':
      return title ? `地球中心（天動説視点）— ${title}` : '地球中心（天動説視点）';
    case 'telescope':
      return title ? `望遠鏡 — ${title}` : '望遠鏡';
    case 'interior':
      return title ? `${title} 内部断面` : '内部断面';
    case 'comet':
      return en ? `${title}  ${en}` : title || '小天体';
    default:
      return en ? `${title}  ${en}` : (title || '太陽系');
  }
}

export function formatSnapshotOverlay(meta = {}, now = new Date()) {
  const heading = headingFor(meta);
  const subheading = meta.subtitle || '';
  const distanceText = formatDistanceLabel(meta.distanceAU, meta.distanceKm);

  const days = Number.isFinite(meta.elapsedDays) ? Math.round(meta.elapsedDays) : 0;
  const timeText = meta.ephemerisOn && meta.calendarLabel
    ? `実暦 ${meta.calendarLabel}`
    : `モデル時刻 ${days < 0 ? '-' : '+'}${Math.abs(days)} 日`;

  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const capturedAtText = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 `
    + `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

  return { heading, subheading, distanceText, timeText, capturedAtText, creditText: CREDIT };
}

function asciiSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildSnapshotFilename(meta = {}, now = new Date()) {
  const slug = asciiSlug(meta.bodyId) || asciiSlug(meta.mode) || 'solar';
  const date = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const stamp = `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`
    + `-${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`;
  return `hoshimeguri-${slug}-${stamp}.png`;
}

// 元の描画キャンバスを写し、下端に暗い帯と刻印を重ねた 2D キャンバスを返す。
export function composeSnapshotCanvas(sourceCanvas, meta = {}, now = new Date()) {
  if (typeof document === 'undefined') return null;
  const srcWidth = Math.max(640, Math.round(sourceCanvas.width || 0));
  const srcHeight = Math.max(360, Math.round(sourceCanvas.height || 0));
  const scale = srcWidth > 1920 ? 1920 / srcWidth : 1;
  const width = Math.max(640, Math.round(srcWidth * scale));
  const height = Math.max(360, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  const overlay = formatSnapshotOverlay(meta, now);
  const bandHeight = Math.round(height * 0.15);
  const bandTop = height - bandHeight;

  const gradient = ctx.createLinearGradient(0, bandTop, 0, height);
  gradient.addColorStop(0, 'rgba(4, 8, 18, 0)');
  gradient.addColorStop(0.35, 'rgba(4, 8, 18, 0.72)');
  gradient.addColorStop(1, 'rgba(2, 4, 10, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, bandTop, width, bandHeight);

  const margin = Math.round(width * 0.025);
  const base = height - margin;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f3d394';
  ctx.font = `500 ${Math.round(height * 0.022)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.creditText, margin, base - Math.round(height * 0.085));

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.round(height * 0.038)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.heading, margin, base - Math.round(height * 0.038));

  ctx.fillStyle = '#bfe0f2';
  ctx.font = `400 ${Math.round(height * 0.024)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.subheading, margin, base);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 ${Math.round(height * 0.026)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.distanceText, width - margin, base - Math.round(height * 0.05));

  ctx.fillStyle = '#bfe0f2';
  ctx.font = `400 ${Math.round(height * 0.022)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.timeText, width - margin, base - Math.round(height * 0.018));

  ctx.fillStyle = 'rgba(191, 224, 242, 0.78)';
  ctx.font = `400 ${Math.round(height * 0.019)}px "Segoe UI", sans-serif`;
  ctx.fillText(overlay.capturedAtText, width - margin, base + Math.round(height * 0.005));

  return canvas;
}

// PNG として保存する。toBlob が使えない環境では toDataURL に切り替える。
export function downloadSnapshotCanvas(canvas, filename) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof document === 'undefined') {
      reject(new Error('canvas is not available'));
      return;
    }
    const trigger = url => {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'hoshimeguri-snapshot.png';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      resolve(filename);
    };

    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(blob => {
        if (!blob) {
          try {
            trigger(canvas.toDataURL('image/png'));
          } catch (error) {
            reject(error);
          }
          return;
        }
        const url = URL.createObjectURL(blob);
        trigger(url);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }, 'image/png');
      return;
    }

    try {
      trigger(canvas.toDataURL('image/png'));
    } catch (error) {
      reject(error);
    }
  });
}
