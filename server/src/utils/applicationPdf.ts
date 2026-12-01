import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface PdfApplicationRecord {
  reference_number: string;
  course_title: string;
  district: string;
  institution_name: string;
  full_name: string;
  date_of_birth: string;
  nationality: string;
  nic_or_passport?: string | null;
  gender?: string | null;
  permanent_address: string;
  mobile: string;
  email: string;
  education_level: string;
  ol_results?: string | null;
  al_results?: string | null;
  relevant_experience?: string | null;
  preferred_schedule: string;
  additional_info?: string | null;
  assigned_district?: string | null;
  assigned_institution_name?: string | null;
  assigned_manager_name?: string | null;
  status: string;
  submitted_at: string;
  documents?: { original_name: string; size_bytes?: number }[];
}

export function createPdfDownloadToken(referenceNumber: string, email: string): string {
  const payload = `${referenceNumber.toUpperCase()}:${email.trim().toLowerCase()}`;
  return crypto.createHmac('sha256', env.jwtSecret).update(payload).digest('hex').slice(0, 32);
}

export function verifyPdfDownloadToken(referenceNumber: string, email: string, token: string): boolean {
  if (!token || token.length < 16) return false;
  const expected = createPdfDownloadToken(referenceNumber, email);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token.trim(), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Converts English letters to UPPERCASE as required for all applicant inputs other than email.
 */
function toCap(value: string | null | undefined, fallback = 'N/A'): string {
  const s = String(value || '').trim();
  if (!s) return fallback;
  return s.toUpperCase();
}

function resolveAssetPath(filename: string): string | null {
  const candidates = [
    path.resolve(__dirname, '../../../client/public/naita-assets/images', filename),
    path.resolve(__dirname, '../../../client/dist/naita-assets/images', filename),
    path.resolve(process.cwd(), 'client/public/naita-assets/images', filename),
    path.resolve(process.cwd(), '../client/public/naita-assets/images', filename),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

interface DecodedPng {
  width: number;
  height: number;
  rgbDeflated: Buffer;
  alphaDeflated: Buffer;
}

interface CachedLogos {
  govLogo: DecodedPng | null;
  naitaJpg: { bytes: Buffer; width: number; height: number } | null;
}

let cachedLogos: CachedLogos | null = null;

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Extracts the Democratic Socialist Republic of Sri Lanka Government Emblem (Coat of Arms)
 * from the left portion of naita-logo.png with its original alpha mask for transparent PDF rendering.
 */
function extractGovEmblemFromLogoPng(pngPath: string): DecodedPng | null {
  try {
    const buf = fs.readFileSync(pngPath);
    if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;

    let pos = 8;
    const idats: Buffer[] = [];
    let fullW = 0;
    let fullH = 0;
    let bitDepth = 8;
    let colorType = 6;

    while (pos < buf.length) {
      const len = buf.readUInt32BE(pos);
      const type = buf.toString('ascii', pos + 4, pos + 8);
      const data = buf.subarray(pos + 8, pos + 8 + len);
      if (type === 'IHDR') {
        fullW = data.readUInt32BE(0);
        fullH = data.readUInt32BE(4);
        bitDepth = data[8];
        colorType = data[9];
      } else if (type === 'IDAT') {
        idats.push(data);
      } else if (type === 'IEND') {
        break;
      }
      pos += 12 + len;
    }

    if (bitDepth !== 8 || colorType !== 6 || fullW === 0 || fullH === 0) return null;

    const raw = zlib.inflateSync(Buffer.concat(idats));
    const bpp = 4;
    const stride = fullW * bpp;
    const rgba = Buffer.alloc(fullH * stride);

    for (let y = 0; y < fullH; y++) {
      const filter = raw[y * (stride + 1)];
      const src = y * (stride + 1) + 1;
      const dst = y * stride;
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? rgba[dst + x - bpp] : 0;
        const b = y > 0 ? rgba[dst - stride + x] : 0;
        const c = x >= bpp && y > 0 ? rgba[dst - stride + x - bpp] : 0;
        const v = raw[src + x];
        let val = v;
        if (filter === 1) val = (v + a) & 0xff;
        else if (filter === 2) val = (v + b) & 0xff;
        else if (filter === 3) val = (v + ((a + b) >> 1)) & 0xff;
        else if (filter === 4) val = (v + paethPredictor(a, b, c)) & 0xff;
        rgba[dst + x] = val;
      }
    }

    // Locate first contiguous non-transparent object horizontally (Sri Lanka Coat of Arms)
    let xStart = -1;
    let xEnd = -1;
    for (let x = 0; x < fullW; x++) {
      let hasInk = false;
      for (let y = 0; y < fullH; y++) {
        if (rgba[(y * fullW + x) * 4 + 3] > 20) {
          hasInk = true;
          break;
        }
      }
      if (hasInk && xStart === -1) xStart = x;
      else if (!hasInk && xStart !== -1) {
        xEnd = x - 1;
        break;
      }
    }
    if (xStart === -1) return null;
    if (xEnd === -1) xEnd = fullW - 1;

    let yStart = fullH;
    let yEnd = 0;
    for (let y = 0; y < fullH; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        if (rgba[(y * fullW + x) * 4 + 3] > 20) {
          if (y < yStart) yStart = y;
          if (y > yEnd) yEnd = y;
        }
      }
    }

    const cropW = xEnd - xStart + 1;
    const cropH = yEnd - yStart + 1;
    const rgbBuf = Buffer.alloc(cropW * cropH * 3);
    const alphaBuf = Buffer.alloc(cropW * cropH);

    for (let y = 0; y < cropH; y++) {
      for (let x = 0; x < cropW; x++) {
        const srcIdx = ((y + yStart) * fullW + (x + xStart)) * 4;
        const dstRgb = (y * cropW + x) * 3;
        const dstA = y * cropW + x;
        rgbBuf[dstRgb] = rgba[srcIdx];
        rgbBuf[dstRgb + 1] = rgba[srcIdx + 1];
        rgbBuf[dstRgb + 2] = rgba[srcIdx + 2];
        alphaBuf[dstA] = rgba[srcIdx + 3];
      }
    }

    return {
      width: cropW,
      height: cropH,
      rgbDeflated: zlib.deflateSync(rgbBuf),
      alphaDeflated: zlib.deflateSync(alphaBuf),
    };
  } catch {
    return null;
  }
}

function loadJpgDimensions(bytes: Buffer): { width: number; height: number } | null {
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) break;
    const marker = bytes[i + 1];
    const len = bytes.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: bytes.readUInt16BE(i + 5),
        width: bytes.readUInt16BE(i + 7),
      };
    }
    i += 2 + len;
  }
  return null;
}

function getOfficialLogos(): CachedLogos {
  if (cachedLogos) return cachedLogos;
  const logoPngPath = resolveAssetPath('naita-logo.png');
  const emblemJpgPath = resolveAssetPath('naita-emblem.jpg');

  const govLogo = logoPngPath ? extractGovEmblemFromLogoPng(logoPngPath) : null;
  let naitaJpg: CachedLogos['naitaJpg'] = null;
  if (emblemJpgPath) {
    const bytes = fs.readFileSync(emblemJpgPath);
    const dims = loadJpgDimensions(bytes);
    if (dims) {
      naitaJpg = { bytes, width: dims.width, height: dims.height };
    }
  }
  cachedLogos = { govLogo, naitaJpg };
  return cachedLogos;
}

/** Escapes text safely into PDF WinAnsi string syntax. */
function pdfStr(text: string): string {
  const normalized = text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ');
  return (
    '(' +
    normalized
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)') +
    ')'
  );
}

/** Estimates width of a string in points for standard PDF Helvetica / Times-Roman fonts. */
function estimateTextWidth(text: string, fontSize: number, bold = false): number {
  let units = 0;
  for (const ch of text) {
    if (ch === 'i' || ch === 'l' || ch === 'I' || ch === '.' || ch === ',' || ch === ':') units += 0.3;
    else if (ch === 'M' || ch === 'W' || ch === 'm' || ch === 'w') units += 0.82;
    else if (ch >= 'A' && ch <= 'Z') units += 0.67;
    else if (ch === ' ') units += 0.28;
    else units += 0.54;
  }
  return units * fontSize * (bold ? 1.05 : 1.0);
}

function wrapLines(text: string, maxWidthPt: number, fontSize: number, bold = false): string[] {
  const paragraphs = String(text || '').split(/\r?\n/);
  const result: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (estimateTextWidth(candidate, fontSize, bold) <= maxWidthPt) {
        current = candidate;
      } else {
        if (current) result.push(current);
        if (estimateTextWidth(word, fontSize, bold) <= maxWidthPt) {
          current = word;
        } else {
          // Hard split very long single token (e.g. long URL or filename)
          let chunk = '';
          for (const ch of word) {
            if (estimateTextWidth(chunk + ch, fontSize, bold) > maxWidthPt && chunk) {
              result.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        }
      }
    }
    if (current) result.push(current);
  }
  return result.length > 0 ? result : ['N/A'];
}

export function buildOfficialApplicationPdf(app: PdfApplicationRecord): Buffer {
  const W = 595.28; // ISO A4 Width (pt)
  const H = 841.89; // ISO A4 Height (pt)
  const MARGIN_X = 34;
  const CONTENT_W = W - MARGIN_X * 2;
  const logos = getOfficialLogos();

  const pages: string[][] = [];
  let cmds: string[] = [];

  const startNewPage = (isContinuation = false) => {
    cmds = [];
    pages.push(cmds);

    // 1. Ceremonial Parchment Outer Wash & Soft Ivory Inner Sheet
    cmds.push('0.976 0.964 0.941 rg');
    cmds.push(`0 0 ${W.toFixed(2)} ${H.toFixed(2)} re f`);

    cmds.push('0.996 0.994 0.988 rg');
    cmds.push(`22 22 ${(W - 44).toFixed(2)} ${(H - 44).toFixed(2)} re f`);

    // 2. Top Ceremonial Maroon & Gold Header Tint Band
    cmds.push('0.984 0.965 0.922 rg');
    cmds.push(`22 ${(H - 122).toFixed(2)} ${(W - 44).toFixed(2)} 100 re f`);

    // Subtle Diagonal Guilloche Watermark Pattern (low opacity)
    cmds.push('q');
    cmds.push('/GSGrid gs');
    cmds.push('0.48 0.08 0.13 RG 0.45 w');
    for (let x = -200; x < W + 250; x += 28) {
      cmds.push(`${x} 24 m ${(x + 320)} ${(H - 24).toFixed(2)} l S`);
    }
    cmds.push('Q');

    // 3. Centered Translucent NAITA Seal Watermark in Page Center
    if (logos.naitaJpg) {
      const wmSize = 230;
      const wmX = (W - wmSize) / 2;
      const wmY = (H - wmSize) / 2 - 20;
      cmds.push('q');
      cmds.push('/GSWm gs');
      cmds.push(`${wmSize} 0 0 ${wmSize} ${wmX.toFixed(2)} ${wmY.toFixed(2)} cm`);
      cmds.push('/ImNaita Do');
      cmds.push('Q');
    }

    // 4. Official Double-Ruled Security Border (Outer Maroon + Inner Gold + Corner Medallions)
    cmds.push('0.478 0.075 0.125 RG 1.8 w');
    cmds.push(`18 18 ${(W - 36).toFixed(2)} ${(H - 36).toFixed(2)} re S`);
    cmds.push('0.784 0.588 0.180 RG 0.8 w');
    cmds.push(`22 22 ${(W - 44).toFixed(2)} ${(H - 44).toFixed(2)} re S`);

    // Corner Maroon & Gold Medallions
    const corners: [number, number][] = [
      [18, H - 28],
      [W - 28, H - 28],
      [18, 18],
      [W - 28, 18],
    ];
    for (const [cx, cy] of corners) {
      cmds.push('0.478 0.075 0.125 rg');
      cmds.push(`${cx.toFixed(2)} ${cy.toFixed(2)} 10 10 re f`);
      cmds.push('0.831 0.659 0.243 rg');
      cmds.push(`${(cx + 2.5).toFixed(2)} ${(cy + 2.5).toFixed(2)} 5 5 re f`);
    }

    // Top Maroon + Gold Crown Ribbon
    cmds.push('0.478 0.075 0.125 rg');
    cmds.push(`22 ${(H - 28).toFixed(2)} ${(W - 44).toFixed(2)} 6 re f`);
    cmds.push('0.831 0.659 0.243 rg');
    cmds.push(`22 ${(H - 30.5).toFixed(2)} ${(W - 44).toFixed(2)} 2.5 re f`);

    // 5. Official Government & NAITA Dual-Logo Letterhead
    if (logos.govLogo) {
      const govH = 60;
      const govW = govH * (logos.govLogo.width / logos.govLogo.height);
      cmds.push('q');
      cmds.push(`${govW.toFixed(2)} 0 0 ${govH} 34 ${(H - 102).toFixed(2)} cm`);
      cmds.push('/ImGov Do');
      cmds.push('Q');
    }

    if (logos.naitaJpg) {
      const sealSize = 58;
      const sealX = W - 34 - sealSize;
      const sealY = H - 101;
      // Subtle circular/square gold backing ring
      cmds.push('0.784 0.588 0.180 RG 1.1 w 1 1 1 rg');
      cmds.push(`${(sealX - 2).toFixed(2)} ${(sealY - 2).toFixed(2)} ${(sealSize + 4).toFixed(2)} ${(sealSize + 4).toFixed(2)} re B`);
      cmds.push('q');
      cmds.push(`${sealSize} 0 0 ${sealSize} ${sealX.toFixed(2)} ${sealY.toFixed(2)} cm`);
      cmds.push('/ImNaita Do');
      cmds.push('Q');
    }

    const drawCentered = (txt: string, y: number, font: string, size: number, rgb: string) => {
      const tw = estimateTextWidth(txt, size, font === 'F2' || font === 'F4' || font === 'F5');
      const tx = Math.max(88, (W - tw) / 2);
      cmds.push(`BT /${font} ${size} Tf ${rgb} rg ${tx.toFixed(2)} ${y.toFixed(2)} Td ${pdfStr(txt)} Tj ET`);
    };

    drawCentered('DEMOCRATIC SOCIALIST REPUBLIC OF SRI LANKA', H - 46, 'F4', 8.0, '0.54 0.38 0.06');
    drawCentered('MINISTRY OF EDUCATION, HIGHER EDUCATION AND VOCATIONAL EDUCATION', H - 57, 'F4', 6.9, '0.24 0.24 0.27');
    drawCentered('NATIONAL APPRENTICE AND INDUSTRIAL TRAINING AUTHORITY (NAITA)', H - 72, 'F2', 9.7, '0.478 0.075 0.125');
    drawCentered(
      'HEAD OFFICE: NO. 971, SRI JAYAWARDENEPURA MAWATHA, WELIKADA, RAJAGIRIYA  |  WWW.NAITA.GOV.LK',
      H - 83.5,
      'F3',
      6.4,
      '0.35 0.35 0.38'
    );
    drawCentered(
      isContinuation
        ? 'OFFICIAL COURSE APPLICATION FORM - CONTINUATION SHEET'
        : 'OFFICIAL COURSE & APPRENTICESHIP REGISTRATION APPLICATION',
      H - 98.5,
      'F4',
      8.1,
      '0.12 0.12 0.15'
    );

    // Full-width Maroon Classification Bar
    cmds.push('0.478 0.075 0.125 rg');
    cmds.push(`${MARGIN_X} ${(H - 123).toFixed(2)} ${CONTENT_W.toFixed(2)} 17 re f`);
    const bannerTxt = isContinuation
      ? `REFERENCE NO: ${toCap(app.reference_number)}  |  APPLICANT: ${toCap(app.full_name)}`
      : 'OFFICIAL FORM NAITA/APP/2026  -  APPLICANT COPY & LOCAL POST SUBMISSION DOCUMENT';
    const bTw = estimateTextWidth(bannerTxt, 8.2, true);
    cmds.push(
      `BT /F4 8.2 Tf 1 1 1 rg ${((W - bTw) / 2).toFixed(2)} ${(H - 117.5).toFixed(2)} Td ${pdfStr(bannerTxt)} Tj ET`
    );
  };

  startNewPage(false);
  let y = H - 132;

  const ensureSpace = (neededPt: number) => {
    if (y - neededPt < 42) {
      startNewPage(true);
      y = H - 134;
    }
  };

  const drawText = (txt: string, x: number, baselineY: number, font: string, size: number, rgb = '0.10 0.11 0.13') => {
    cmds.push(`BT /${font} ${size} Tf ${rgb} rg ${x.toFixed(2)} ${baselineY.toFixed(2)} Td ${pdfStr(txt)} Tj ET`);
  };

  // Reference Strip Box (Page 1 Top)
  const submittedStr = app.submitted_at
    ? new Date(app.submitted_at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
    : 'RECORDED';
  const refBoxH = 30;
  cmds.push('0.992 0.976 0.933 rg 0.784 0.588 0.180 RG 0.9 w');
  cmds.push(`${MARGIN_X} ${(y - refBoxH).toFixed(2)} ${CONTENT_W.toFixed(2)} ${refBoxH} re B`);

  const col1X = MARGIN_X + 10;
  const col2X = MARGIN_X + 225;
  const col3X = MARGIN_X + 365;
  drawText('APPLICATION REFERENCE NO:', col1X, y - 11, 'F4', 6.8, '0.45 0.42 0.36');
  drawText(toCap(app.reference_number), col1X, y - 23, 'F5', 11.2, '0.478 0.075 0.125');

  drawText('CURRENT PORTAL STATUS:', col2X, y - 11, 'F4', 6.8, '0.45 0.42 0.36');
  drawText(toCap(app.status || 'SUBMITTED'), col2X, y - 23, 'F4', 9.2, '0.06 0.46 0.28');

  drawText('ONLINE SUBMISSION TIMESTAMP:', col3X, y - 11, 'F4', 6.8, '0.45 0.42 0.36');
  drawText(toCap(submittedStr), col3X, y - 23, 'F4', 8.2, '0.15 0.15 0.18');
  y -= refBoxH + 10;

  const drawSectionHeader = (title: string) => {
    ensureSpace(36);
    cmds.push('0.955 0.935 0.902 rg 0.478 0.075 0.125 RG 0.6 w');
    cmds.push(`${MARGIN_X} ${(y - 16).toFixed(2)} ${CONTENT_W.toFixed(2)} 16 re B`);
    // Left maroon accent square
    cmds.push('0.478 0.075 0.125 rg');
    cmds.push(`${MARGIN_X} ${(y - 16).toFixed(2)} 4 16 re f`);
    drawText(title, MARGIN_X + 10, y - 11.2, 'F4', 8.3, '0.478 0.075 0.125');
    y -= 18;
  };

  interface CellField {
    label: string;
    value: string;
    bold?: boolean;
    preserveCase?: boolean;
  }

  const drawTwoColRow = (left: CellField, right: CellField, zebra = false) => {
    const colW = CONTENT_W / 2;
    const innerW = colW - 14;
    const lVal = left.preserveCase ? String(left.value || 'N/A').trim() || 'N/A' : toCap(left.value);
    const rVal = right.preserveCase ? String(right.value || 'N/A').trim() || 'N/A' : toCap(right.value);

    const lLines = wrapLines(lVal, innerW, 8.0, Boolean(left.bold));
    const rLines = wrapLines(rVal, innerW, 8.0, Boolean(right.bold));
    const maxLines = Math.max(lLines.length, rLines.length);
    const rowH = 13 + maxLines * 10 + 4;
    ensureSpace(rowH);

    cmds.push(zebra ? '0.985 0.980 0.970 rg' : '1 1 1 rg');
    cmds.push('0.85 0.83 0.80 RG 0.5 w');
    cmds.push(`${MARGIN_X} ${(y - rowH).toFixed(2)} ${colW.toFixed(2)} ${rowH.toFixed(2)} re B`);
    cmds.push(`${(MARGIN_X + colW).toFixed(2)} ${(y - rowH).toFixed(2)} ${colW.toFixed(2)} ${rowH.toFixed(2)} re B`);

    drawText(left.label, MARGIN_X + 7, y - 9.8, 'F4', 6.4, '0.42 0.40 0.38');
    lLines.forEach((ln, idx) => {
      drawText(ln, MARGIN_X + 7, y - 20.2 - idx * 10, left.bold ? 'F4' : 'F3', 8.0, '0.09 0.10 0.12');
    });

    drawText(right.label, MARGIN_X + colW + 7, y - 9.8, 'F4', 6.4, '0.42 0.40 0.38');
    rLines.forEach((ln, idx) => {
      drawText(
        ln,
        MARGIN_X + colW + 7,
        y - 20.2 - idx * 10,
        right.bold ? 'F4' : 'F3',
        8.0,
        right.preserveCase ? '0.06 0.25 0.55' : '0.09 0.10 0.12'
      );
    });

    y -= rowH;
  };

  const drawFullRow = (field: CellField, zebra = false) => {
    const innerW = CONTENT_W - 14;
    const fVal = field.preserveCase ? String(field.value || 'N/A').trim() || 'N/A' : toCap(field.value);
    const lines = wrapLines(fVal, innerW, 8.0, Boolean(field.bold));
    const rowH = 13 + lines.length * 10 + 4;
    ensureSpace(rowH);

    cmds.push(zebra ? '0.985 0.980 0.970 rg' : '1 1 1 rg');
    cmds.push('0.85 0.83 0.80 RG 0.5 w');
    cmds.push(`${MARGIN_X} ${(y - rowH).toFixed(2)} ${CONTENT_W.toFixed(2)} ${rowH.toFixed(2)} re B`);

    drawText(field.label, MARGIN_X + 7, y - 9.8, 'F4', 6.4, '0.42 0.40 0.38');
    lines.forEach((ln, idx) => {
      drawText(ln, MARGIN_X + 7, y - 20.2 - idx * 10, field.bold ? 'F4' : 'F3', 8.0, '0.09 0.10 0.12');
    });

    y -= rowH;
  };

  // SECTION 01: COURSE & TRAINING CENTRE
  drawSectionHeader('01. PROGRAMME & ASSIGNED DISTRICT OFFICE ALLOCATION');
  drawTwoColRow(
    { label: 'COURSE APPLIED FOR', value: app.course_title, bold: true },
    { label: 'PREFERRED TRAINING SCHEDULE', value: app.preferred_schedule },
    false
  );
  drawTwoColRow(
    { label: 'PREFERRED DISTRICT', value: app.assigned_district || app.district, bold: true },
    { label: 'TRAINING INSTITUTE / DISTRICT OFFICE', value: app.assigned_institution_name || app.institution_name },
    true
  );
  y -= 7;

  // SECTION 02: APPLICANT PERSONAL INFORMATION (All English Capital Letters)
  drawSectionHeader('02. APPLICANT PERSONAL DETAILS (ENGLISH CAPITAL LETTERS)');
  drawFullRow({ label: 'FULL LEGAL NAME (AS PER NIC / BIRTH CERTIFICATE)', value: app.full_name, bold: true }, false);
  drawTwoColRow(
    { label: 'NATIONAL IDENTITY CARD (NIC) / PASSPORT NO.', value: app.nic_or_passport || 'NOT PROVIDED', bold: true },
    { label: 'DATE OF BIRTH (YYYY-MM-DD)', value: app.date_of_birth },
    true
  );
  drawTwoColRow(
    { label: 'GENDER', value: app.gender || 'NOT SPECIFIED' },
    { label: 'NATIONALITY', value: app.nationality || 'SRI LANKAN' },
    false
  );
  y -= 7;

  // SECTION 03: CONTACT & ADDRESS (Email preserved as lowercase/submitted, others UPPERCASE)
  drawSectionHeader('03. PERMANENT RESIDENCE & CONTACT PARTICULARS');
  drawFullRow({ label: 'PERMANENT RESIDENTIAL ADDRESS', value: app.permanent_address }, false);
  drawTwoColRow(
    { label: 'MOBILE TELEPHONE NUMBER', value: app.mobile, bold: true },
    {
      label: 'EMAIL ADDRESS (EXACT LOWERCASE / REGISTERED)',
      value: String(app.email || '').trim().toLowerCase(),
      bold: true,
      preserveCase: true,
    },
    true
  );
  if (app.additional_info && app.additional_info.trim()) {
    drawFullRow({ label: 'ADDITIONAL APPLICANT NOTES', value: app.additional_info }, false);
  }
  y -= 7;

  // SECTION 04: EDUCATIONAL QUALIFICATIONS & UPLOADED FILES
  drawSectionHeader('04. EDUCATIONAL QUALIFICATIONS, EXPERIENCE & ATTACHMENTS');
  drawTwoColRow(
    { label: 'HIGHEST EDUCATIONAL QUALIFICATION', value: app.education_level, bold: true },
    {
      label: 'SUPPORTING DOCUMENTS ATTACHED ONLINE',
      value:
        app.documents && app.documents.length > 0
          ? `${app.documents.length} FILE(S): ${app.documents.map((d) => d.original_name).join(', ')}`
          : 'NONE UPLOADED ONLINE (SUBMIT VIA POST IF REQUESTED)',
    },
    false
  );
  drawTwoColRow(
    { label: 'G.C.E. O/L EXAMINATION SUMMARY', value: app.ol_results || 'NOT PROVIDED' },
    { label: 'G.C.E. A/L EXAMINATION SUMMARY', value: app.al_results || 'NOT PROVIDED' },
    true
  );
  drawFullRow(
    { label: 'PRIOR WORKSHOP, APPRENTICESHIP OR WORK EXPERIENCE', value: app.relevant_experience || 'NONE DECLARED' },
    false
  );
  y -= 8;

  // SECTION 05: APPLICANT DECLARATION, SIGNATURE & DATE
  const sigSectionH = 128;
  ensureSpace(sigSectionH + 92);
  drawSectionHeader('05. APPLICANT DECLARATION, SIGNATURE & DATE (FOR RECORD / POSTAL SUBMISSION)');

  const declBoxH = 104;
  cmds.push('0.994 0.991 0.982 rg 0.478 0.075 0.125 RG 0.8 w');
  cmds.push(`${MARGIN_X} ${(y - declBoxH).toFixed(2)} ${CONTENT_W.toFixed(2)} ${declBoxH} re B`);

  const declText =
    'I HEREBY DECLARE THAT THE PARTICULARS FURNISHED ABOVE ARE TRUE, COMPLETE, AND ACCURATE TO THE BEST OF MY KNOWLEDGE. I AGREE TO ABIDE BY THE RULES AND TRAINING REGULATIONS OF NAITA AND ACKNOWLEDGE THAT SUBMISSION BY POST REQUIRES MY ORIGINAL SIGNATURE AND DATE BELOW.';
  const declLines = wrapLines(declText, CONTENT_W - 140, 7.3, false);
  declLines.forEach((ln, idx) => {
    drawText(ln, MARGIN_X + 10, y - 13 - idx * 9.5, 'F1', 7.3, '0.18 0.18 0.20');
  });

  // Right-side Passport Photo Box for Postal Submissions
  const photoBoxW = 92;
  const photoBoxH = 88;
  const photoBoxX = MARGIN_X + CONTENT_W - photoBoxW - 10;
  const photoBoxY = y - declBoxH + 8;
  cmds.push('1 1 1 rg 0.65 0.62 0.58 RG 0.7 w [3 2] 0 d');
  cmds.push(`${photoBoxX.toFixed(2)} ${photoBoxY.toFixed(2)} ${photoBoxW} ${photoBoxH} re B`);
  cmds.push('[] 0 d');
  drawText('AFFIX PASSPORT', photoBoxX + 14, photoBoxY + 54, 'F4', 6.8, '0.45 0.45 0.48');
  drawText('PHOTOGRAPH HERE', photoBoxX + 11, photoBoxY + 43, 'F4', 6.8, '0.45 0.45 0.48');
  drawText('(IF SENDING BY POST)', photoBoxX + 9, photoBoxY + 31, 'F3', 6.2, '0.52 0.52 0.55');

  // Applicant Signature Line
  const sigLineY = y - declBoxH + 25;
  const sigX1 = MARGIN_X + 14;
  const sigX2 = MARGIN_X + 224;
  cmds.push('0.20 0.20 0.24 RG 0.8 w');
  cmds.push(`${sigX1} ${sigLineY.toFixed(2)} m ${sigX2} ${sigLineY.toFixed(2)} l S`);
  drawText('APPLICANT SIGNATURE (SIGN IN INK)', sigX1, sigLineY - 11, 'F4', 7.1, '0.478 0.075 0.125');

  // Applicant Date Line
  const dateX1 = MARGIN_X + 244;
  const dateX2 = MARGIN_X + 398;
  drawText('_____  /  _____  /  20____', dateX1 + 14, sigLineY + 6, 'F5', 8.4, '0.50 0.48 0.45');
  cmds.push(`${dateX1} ${sigLineY.toFixed(2)} m ${dateX2} ${sigLineY.toFixed(2)} l S`);
  drawText('DATE (DD / MM / YYYY)', dateX1 + 24, sigLineY - 11, 'F4', 7.1, '0.478 0.075 0.125');

  y -= declBoxH + 7;

  // SECTION 06: OFFICIAL / POSTAL FORWARDING USE ONLY
  const postBoxH = 70;
  ensureSpace(postBoxH + 10);
  cmds.push('0.968 0.955 0.935 rg 0.784 0.588 0.180 RG 0.7 w');
  cmds.push(`${MARGIN_X} ${(y - postBoxH).toFixed(2)} ${CONTENT_W.toFixed(2)} ${postBoxH} re B`);

  const splitX = MARGIN_X + 295;
  cmds.push('0.784 0.588 0.180 RG 0.6 w');
  cmds.push(`${splitX.toFixed(2)} ${(y - postBoxH).toFixed(2)} m ${splitX.toFixed(2)} ${y.toFixed(2)} l S`);

  drawText('LOCAL POST SUBMISSION INSTRUCTIONS (IF APPLICABLE):', MARGIN_X + 8, y - 12, 'F4', 7.0, '0.478 0.075 0.125');
  const postGuide = `ENCLOSE COPIES OF NIC, BIRTH CERTIFICATE & O/L-A/L CERTIFICATES WITH THIS SIGNED FORM. ADDRESS REGISTERED POST TO: NAITA DISTRICT OFFICE - ${toCap(app.assigned_district || app.district)} (${toCap(app.assigned_institution_name || app.institution_name)}). MARK REF NO "${toCap(app.reference_number)}" ON ENVELOPE.`;
  wrapLines(postGuide, 276, 6.6, false).forEach((ln, idx) => {
    drawText(ln, MARGIN_X + 8, y - 23 - idx * 8.8, 'F3', 6.6, '0.20 0.20 0.24');
  });

  drawText('FOR NAITA DISTRICT OFFICE USE ONLY:', splitX + 8, y - 12, 'F4', 7.0, '0.478 0.075 0.125');
  drawText('RECEIVED DATE:  _____ / _____ / 20____', splitX + 8, y - 27, 'F3', 7.0, '0.20 0.20 0.24');
  drawText('OFFICER SIGN & ID: ______________________', splitX + 8, y - 42, 'F3', 7.0, '0.20 0.20 0.24');
  drawText('MANAGER ASSIGNED: ' + toCap(app.assigned_manager_name || 'DISTRICT UNIT').slice(0, 26), splitX + 8, y - 57, 'F4', 6.8, '0.25 0.25 0.28');

  // Add Page Footers across all generated pages
  const totalPages = pages.length;
  pages.forEach((pageCmds, idx) => {
    const fTxt = `OFFICIAL DIGITAL RECORD GENERATED BY NAITA PORTAL (WWW.NAITA.GOV.LK)  |  REF: ${toCap(app.reference_number)}  |  PAGE ${idx + 1} OF ${totalPages}`;
    const fW = estimateTextWidth(fTxt, 6.7, true);
    pageCmds.push(
      `BT /F4 6.7 Tf 0.42 0.39 0.35 rg ${((W - fW) / 2).toFixed(2)} 25.5 Td ${pdfStr(fTxt)} Tj ET`
    );
  });

  // Assemble PDF Object Graph cleanly
  const objects: { id: number; body: Buffer }[] = [];
  let nextId = 1;
  const alloc = () => nextId++;

  const catalogId = alloc();
  const pagesId = alloc();
  const f1Id = alloc();
  const f2Id = alloc();
  const f3Id = alloc();
  const f4Id = alloc();
  const f5Id = alloc();
  const gsWmId = alloc();
  const gsGridId = alloc();
  const govAlphaId = logos.govLogo ? alloc() : 0;
  const govImgId = logos.govLogo ? alloc() : 0;
  const naitaImgId = logos.naitaJpg ? alloc() : 0;

  const pageEntries = pages.map((pageCmds) => ({
    pageId: alloc(),
    contentId: alloc(),
    stream: Buffer.from(pageCmds.join('\n'), 'latin1'),
  }));

  const addObj = (id: number, content: string | Buffer) => {
    objects.push({
      id,
      body: typeof content === 'string' ? Buffer.from(content, 'latin1') : content,
    });
  };

  addObj(catalogId, `<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  addObj(
    pagesId,
    `<< /Type /Pages /Kids [${pageEntries.map((p) => `${p.pageId} 0 R`).join(' ')}] /Count ${pageEntries.length} >>`
  );

  addObj(f1Id, '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>');
  addObj(f2Id, '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>');
  addObj(f3Id, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  addObj(f4Id, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  addObj(f5Id, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');

  addObj(gsWmId, '<< /Type /ExtGState /ca 0.055 /CA 0.055 >>');
  addObj(gsGridId, '<< /Type /ExtGState /ca 0.032 /CA 0.032 >>');

  if (logos.govLogo) {
    const aStream = logos.govLogo.alphaDeflated;
    addObj(
      govAlphaId,
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${logos.govLogo.width} /Height ${logos.govLogo.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${aStream.length} >>\nstream\n`,
          'latin1'
        ),
        aStream,
        Buffer.from('\nendstream', 'latin1'),
      ])
    );

    const rgbStream = logos.govLogo.rgbDeflated;
    addObj(
      govImgId,
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${logos.govLogo.width} /Height ${logos.govLogo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /SMask ${govAlphaId} 0 R /Length ${rgbStream.length} >>\nstream\n`,
          'latin1'
        ),
        rgbStream,
        Buffer.from('\nendstream', 'latin1'),
      ])
    );
  }

  if (logos.naitaJpg) {
    const jBytes = logos.naitaJpg.bytes;
    addObj(
      naitaImgId,
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${logos.naitaJpg.width} /Height ${logos.naitaJpg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jBytes.length} >>\nstream\n`,
          'latin1'
        ),
        jBytes,
        Buffer.from('\nendstream', 'latin1'),
      ])
    );
  }

  const xobjectEntries: string[] = [];
  if (govImgId) xobjectEntries.push(`/ImGov ${govImgId} 0 R`);
  if (naitaImgId) xobjectEntries.push(`/ImNaita ${naitaImgId} 0 R`);

  const resourcesDict =
    `<< /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R /F4 ${f4Id} 0 R /F5 ${f5Id} 0 R >> ` +
    `/ExtGState << /GSWm ${gsWmId} 0 R /GSGrid ${gsGridId} 0 R >> ` +
    (xobjectEntries.length ? `/XObject << ${xobjectEntries.join(' ')} >> ` : '') +
    `>>`;

  for (const p of pageEntries) {
    addObj(
      p.pageId,
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources ${resourcesDict} /Contents ${p.contentId} 0 R >>`
    );
    const compressed = zlib.deflateSync(p.stream);
    addObj(
      p.contentId,
      Buffer.concat([
        Buffer.from(`<< /Filter /FlateDecode /Length ${compressed.length} >>\nstream\n`, 'latin1'),
        compressed,
        Buffer.from('\nendstream', 'latin1'),
      ])
    );
  }

  objects.sort((a, b) => a.id - b.id);
  const chunks: Buffer[] = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')];
  const offsets: number[] = [0];
  let byteOffset = chunks[0].length;

  for (const obj of objects) {
    offsets[obj.id] = byteOffset;
    const head = Buffer.from(`${obj.id} 0 obj\n`, 'latin1');
    const tail = Buffer.from('\nendobj\n', 'latin1');
    chunks.push(head, obj.body, tail);
    byteOffset += head.length + obj.body.length + tail.length;
  }

  const xrefOffset = byteOffset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  const trailer =
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;

  chunks.push(Buffer.from(xrefLines.join('') + trailer, 'latin1'));
  return Buffer.concat(chunks);
}
