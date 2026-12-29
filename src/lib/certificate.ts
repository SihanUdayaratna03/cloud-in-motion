import { covers, LEVELS, type Certificate } from '../../shared/exam';

/** A4 on its side, at 96 dots per inch. The drawing uses these units at every size. */
export const PAGE = { w: 1123, h: 794 };
const MID = PAGE.w / 2;
const NAVY = '#0b2340';
const TEXT = '#33475e';
const SOFT = '#4a5d73';
const HEAD = '"Schibsted Grotesk Variable", "Noto Sans Sinhala Variable", sans-serif';
const BODY = '"Hanken Grotesk Variable", "Noto Sans Sinhala Variable", sans-serif';
const LOOK = {
  aws: { name: 'AWS', accent: '#f59a14', ink: '#8a5200', line: '#c77700', faint: 0.1 },
  azure: { name: 'Azure', accent: '#0b63ce', ink: '#0a55b0', line: '#0b63ce', faint: 0.075 },
};
/** Where anybody can check a certificate. */
export const addressOf = (c: Certificate) => `cloud-in-motion.vercel.app/certificate/${c.number}`;

export const titleOf = (c: Certificate) => `${LOOK[c.cloud].name} Cloud: ${LEVELS[c.level]} Level`;
export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const MARK = [
  'M3.5 11.6 15.3 18v11.7L4.3 23.7a1.5 1.5 0 0 1-.8-1.3z',
  'M28.5 11.6 16.7 18v11.7l11-6a1.5 1.5 0 0 0 .8-1.3z',
  'M15.3 4.3a1.5 1.5 0 0 1 1.4 0L28 10.4 16 16.9 4 10.4z',
];
function mark(g: CanvasRenderingContext2D, x: number, y: number, scale: number, colors: string[]) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  MARK.forEach((d, i) => {
    g.fillStyle = colors[i];
    g.fill(new Path2D(d));
  });
  g.restore();
}

/** The fine lines behind the text: waves around a hexagon, as on a banknote. */
function rosette(g: CanvasRenderingContext2D, color: string, faint: number) {
  g.save();
  g.translate(MID, PAGE.h / 2);
  g.scale(680 / 660, 680 / 660);
  g.globalAlpha = faint;
  g.strokeStyle = color;
  g.lineWidth = 0.8;
  for (const [r, wave, lobes, hex] of [
    [286, 24, 36, 0.05],
    [232, 24, 30, 0.055],
    [178, 24, 24, 0.06],
    [124, 24, 18, 0.07],
    [72, 20, 12, 0.08],
  ])
    for (let k = 0; k < 8; k++) {
      g.beginPath();
      for (let i = 0; i <= 540; i++) {
        const a = (i / 540) * 2 * Math.PI;
        const d = r * (1 + hex * Math.cos(6 * a)) + wave * Math.cos(lobes * a + (k / 8) * 2 * Math.PI);
        g.lineTo(d * Math.sin(a), -d * Math.cos(a));
      }
      g.stroke();
    }
  g.restore();
}

function seal(g: CanvasRenderingContext2D, c: Certificate) {
  const { accent, ink, name } = LOOK[c.cloud];
  const white = '#ffffff';
  const dark = c.cloud === 'aws' ? NAVY : white;
  const [face, ring, words, cube] = [
    [white, accent, ink, ['#f59a14', '#0b63ce', NAVY]],
    [accent, white, dark, [dark, dark, dark]],
    [NAVY, accent, white, ['#f59a14', '#4f9bee', white]],
  ][c.level] as [string, string, string, string[]];
  g.save();
  g.translate(MID, 627);
  g.beginPath();
  for (let i = 0; i <= 480; i++) {
    const a = (i / 480) * 2 * Math.PI;
    const r = 65 + 1.9 * Math.cos(44 * a);
    g.lineTo(r * Math.sin(a), -r * Math.cos(a));
  }
  g.fillStyle = face;
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = c.level ? 1.5 : 2;
  g.stroke();
  g.strokeStyle = ring;
  g.lineWidth = 1.2;
  for (const r of [58, 36]) {
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    g.stroke();
  }
  // The words run around the ring, one letter at a time.
  g.fillStyle = words;
  g.font = `600 10.5px ${HEAD}`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const text = [...`CLOUD IN MOTION • ${name.toUpperCase()} ${LEVELS[c.level].toUpperCase()} • `];
  const widths = text.map((t) => g.measureText(t).width);
  const gap = (2 * Math.PI * 43.3 - widths.reduce((a, b) => a + b, 0)) / text.length;
  let along = 0;
  text.forEach((t, i) => {
    const a = (along + widths[i] / 2) / 43.3 + Math.PI;
    g.save();
    g.rotate(a);
    g.fillText(t, 0, -43.3);
    g.restore();
    along += widths[i] + gap;
  });
  mark(g, -20.8, -21.8, 1.3, cube);
  g.restore();
}

function frame(g: CanvasRenderingContext2D, c: Certificate) {
  const { accent } = LOOK[c.cloud];
  const box = (inset: number, width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.strokeRect(inset, inset, PAGE.w - 2 * inset, PAGE.h - 2 * inset);
  };
  if (c.level === 0) box(30, 2, accent);
  if (c.level === 1) {
    box(21, 14, accent);
    box(38, 1.5, accent);
  }
  if (c.level === 2) {
    box(25, 22, NAVY);
    box(46, 2, accent);
  }
}

/** Draws the certificate on a canvas of the given width, in pixels. */
export async function draw(canvas: HTMLCanvasElement, c: Certificate, width: number) {
  // The letters must be there before they are drawn, also the Sinhala ones if the name needs them.
  const words = `${c.name} Certificate 0123456789`;
  await Promise.all(
    [600, 700].map((w) => document.fonts.load(`${w} 40px ${HEAD}`, words)).concat(document.fonts.load(`400 18px ${BODY}`, words)),
  );

  canvas.width = width;
  canvas.height = Math.round((width * PAGE.h) / PAGE.w);
  const g = canvas.getContext('2d')!;
  const { ink, line, faint } = LOOK[c.cloud];
  g.scale(width / PAGE.w, width / PAGE.w);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, PAGE.w, PAGE.h);
  rosette(g, line, faint);
  frame(g, c);

  const say = (text: string, x: number, y: number, weight: number, size: number, color: string, head = true, track = 0) => {
    g.font = `${weight} ${size}px ${head ? HEAD : BODY}`;
    if ('letterSpacing' in g) g.letterSpacing = `${track * size}px`;
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillText(text, x, y);
  };
  const rule = (x1: number, x2: number, y: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x1, y, x2 - x1, 1.25);
  };

  mark(g, 453.4, 78.2, 1.26, ['#f59a14', '#0b63ce', NAVY]);
  say('Cloud in Motion', 584, 107, 600, 23, NAVY, true, -0.02);
  say('Certificate of Achievement', MID, 194, 600, 46, ink, true, -0.025);
  say('This is to certify that', MID, 245.6, 400, 18, TEXT, false);

  // A long name gets smaller letters, so that it stays on one line.
  g.font = `700 50px ${HEAD}`;
  if ('letterSpacing' in g) g.letterSpacing = '-1.25px';
  const size = Math.max(24, Math.min(50, (50 * 712) / g.measureText(c.name).width));
  say(c.name, MID, 305 - (50 - size) * 0.2, 700, size, NAVY, true, -0.025);
  rule(201.5, 921.5, 327, '#9fb0c1');

  say(`has passed the one-hour practical exam, with a score of ${c.score}%, in`, MID, 364, 400, 18, TEXT, false);
  say(titleOf(c), MID, 409.4, 700, 35, NAVY, true, -0.02);

  g.font = `400 16px ${BODY}`;
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  const lines = [''];
  for (const word of covers[c.cloud][c.level].split(' ')) {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (g.measureText(next).width > 660) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((l, i) => say(l, MID, 446.6 + i * 24, 400, 16, TEXT, false));

  seal(g, c);
  for (const [value, label, x] of [
    [longDate(c.date), 'Date of exam', 265],
    [c.number, 'Certificate number', 858],
  ] as [string, string, number][]) {
    say(value, x, 643, 600, 20, NAVY);
    rule(x - 135, x + 135, 656, NAVY);
    say(label, x, 679, 400, 15, SOFT, false);
  }
  say(`Check this certificate at ${addressOf(c)}`, MID, 716, 600, 13, TEXT, false);
  say(
    'Issued by cloud-in-motion.vercel.app, an independent learning site. Not an AWS or Microsoft certification.',
    MID,
    735,
    400,
    12.5,
    SOFT,
    false,
  );
}

const blob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made'))), type, quality));

/** One A4 page with the picture on it, the main words as invisible text for searching, and a link over the address. */
export function pdf(jpeg: Uint8Array, w: number, h: number, words: string[], link: string): Uint8Array {
  const [pw, ph] = [841.89, 595.28];
  const plain = words.filter((x) => /^[\x20-\x7e]+$/.test(x)).map((x) => x.replace(/[\\()]/g, '\\$&'));
  const page =
    `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q\n` + `BT 3 Tr /F1 14 Tf 60 ${ph / 2} Td 18 TL ${plain.map((x) => `(${x}) Tj T*`).join(' ')} ET`;
  const bytes = (s: string) => new TextEncoder().encode(s);
  const objects: Uint8Array[][] = [
    [bytes('<< /Type /Catalog /Pages 2 0 R /Lang (en) >>')],
    [bytes('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')],
    [
      bytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> /Font << /F1 6 0 R >> >> /Annots [8 0 R] >>`,
      ),
    ],
    [bytes(`<< /Length ${page.length} >>\nstream\n${page}\nendstream`)],
    [
      bytes(
        `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      ),
      jpeg,
      bytes('\nendstream'),
    ],
    [bytes('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')],
    [bytes(`<< /Title (${plain[0] ?? 'Certificate'}) /Creator (cloud-in-motion.vercel.app) >>`)],
    [bytes(`<< /Type /Annot /Subtype /Link /Rect [180 50 662 72] /Border [0 0 0] /A << /S /URI /URI (${link}) >> >>`)],
  ];
  const parts: Uint8Array[] = [bytes('%PDF-1.4\n')];
  let at = parts[0].length;
  const offsets: number[] = [];
  const add = (p: Uint8Array) => {
    parts.push(p);
    at += p.length;
  };
  objects.forEach((o, i) => {
    offsets.push(at);
    add(bytes(`${i + 1} 0 obj\n`));
    o.forEach(add);
    add(bytes('\nendobj\n'));
  });
  const xref = at;
  add(
    bytes(
      `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`,
    ),
  );
  add(bytes(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const out = new Uint8Array(at);
  let k = 0;
  for (const p of parts) {
    out.set(p, k);
    k += p.length;
  }
  return out;
}

/** Saves the certificate, sharp enough for print. */
export async function download(c: Certificate, as: 'pdf' | 'png') {
  const canvas = document.createElement('canvas');
  await draw(canvas, c, as === 'pdf' ? 3508 : 2246);
  let file: Blob;
  if (as === 'png') file = await blob(canvas, 'image/png');
  else {
    const jpeg = new Uint8Array(await (await blob(canvas, 'image/jpeg', 0.93)).arrayBuffer());
    const words = [`Certificate of Achievement, ${titleOf(c)}`, c.name, longDate(c.date), c.number, addressOf(c)];
    file = new Blob([pdf(jpeg, canvas.width, canvas.height, words, `https://${addressOf(c)}`) as BlobPart], { type: 'application/pdf' });
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = `cloud-in-motion-${c.cloud}-${LEVELS[c.level].toLowerCase()}-certificate.${as}`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
