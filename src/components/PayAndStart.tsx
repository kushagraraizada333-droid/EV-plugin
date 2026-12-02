import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  PlugZap,
  QrCode,
  Sun,
  Wallet,
  Zap,
} from 'lucide-react';
import type {
  ConditionMode,
  DriverType,
  FidelityMode,
  Language,
  Station,
  UpiApp,
  VehicleProfile,
} from '../types';
import { T, txt } from '../data/translations';
import { computeSessionFinancials, formatRupees } from '../utils/chargingMath';

const UPI_ID = 'evpluginjaipur@upi';
const UPI_QR_URI = 'upi://pay?pa=evpluginjaipur@upi&pn=EVPluginJaipur&cu=INR';
const SUPPORTED_UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'] as const;

// Pure TypeScript ISO/IEC 18004 Version 5-Q (37x37, 25% ECC recovery) QR matrix builder
const QR_SIZE = 37;
const QR_DATA_CODEWORDS = 62;
const QR_EC_PER_BLOCK = 18;
const QR_BLOCK_DATA_LENS = [15, 15, 16, 16] as const;

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildRsGenerator(degree: number): number[] {
  let gen = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
    }
    gen = next;
  }
  return gen;
}

function computeRsEc(data: number[], ecLen: number, gen: number[]): number[] {
  const msg = [...data, ...new Array<number>(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef === 0) continue;
    for (let j = 1; j <= ecLen; j++) {
      msg[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return msg.slice(data.length);
}

function applyMaskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function encodeFormatBitsQ(mask: number): number {
  // Error Correction Level Q = 0b11
  const data = (0b11 << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function evaluatePenalty(m: boolean[][]): number {
  let penalty = 0;
  // Rule 1: 5+ consecutive same-color modules in rows/cols
  for (let i = 0; i < QR_SIZE; i++) {
    let runR = 1;
    let runC = 1;
    for (let j = 1; j < QR_SIZE; j++) {
      if (m[i][j] === m[i][j - 1]) runR++;
      else {
        if (runR >= 5) penalty += runR - 2;
        runR = 1;
      }
      if (m[j][i] === m[j - 1][i]) runC++;
      else {
        if (runC >= 5) penalty += runC - 2;
        runC = 1;
      }
    }
    if (runR >= 5) penalty += runR - 2;
    if (runC >= 5) penalty += runC - 2;
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < QR_SIZE - 1; r++) {
    for (let c = 0; c < QR_SIZE - 1; c++) {
      const v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }
  // Rule 4: dark module balance
  let darkCount = 0;
  for (let r = 0; r < QR_SIZE; r++) {
    for (let c = 0; c < QR_SIZE; c++) {
      if (m[r][c]) darkCount++;
    }
  }
  const pct = (darkCount * 100) / (QR_SIZE * QR_SIZE);
  penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return penalty;
}

function buildQrV5QMatrix(payload: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(payload));
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Byte mode indicator (0100) + 8-bit character count
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = QR_DATA_CODEWORDS * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const dataCodewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    dataCodewords.push(val);
  }

  const gen = buildRsGenerator(QR_EC_PER_BLOCK);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (const len of QR_BLOCK_DATA_LENS) {
    const blk = dataCodewords.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(blk);
    ecBlocks.push(computeRsEc(blk, QR_EC_PER_BLOCK, gen));
  }

  const interleaved: number[] = [];
  for (let i = 0; i < 16; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < QR_EC_PER_BLOCK; i++) {
    for (const ec of ecBlocks) interleaved.push(ec[i]);
  }

  const streamBits: number[] = [];
  for (const cw of interleaved) {
    for (let b = 7; b >= 0; b--) streamBits.push((cw >> b) & 1);
  }
  // Version 5 requires 7 remainder 0 bits
  for (let i = 0; i < 7; i++) streamBits.push(0);

  const isFunc = Array.from({ length: QR_SIZE }, () => new Array<boolean>(QR_SIZE).fill(false));
  const base = Array.from({ length: QR_SIZE }, () => new Array<boolean>(QR_SIZE).fill(false));

  const setFunc = (r: number, c: number, val: boolean) => {
    if (r >= 0 && r < QR_SIZE && c >= 0 && c < QR_SIZE) {
      isFunc[r][c] = true;
      base[r][c] = val;
    }
  };

  // 3 Finder patterns + separators
  for (const [r0, c0] of [
    [0, 0],
    [0, QR_SIZE - 7],
    [QR_SIZE - 7, 0],
  ]) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
          setFunc(r0 + dr, c0 + dc, false);
        } else {
          const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          setFunc(r0 + dr, c0 + dc, dist !== 2);
        }
      }
    }
  }

  // Version 5 alignment pattern at (30, 30)
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setFunc(30 + dr, 30 + dc, dist !== 1);
    }
  }

  // Timing patterns
  for (let i = 8; i <= QR_SIZE - 9; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format cells
  setFunc(29, 8, true);
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFunc[8][i] = true;
      isFunc[i][8] = true;
    }
  }
  for (let i = QR_SIZE - 8; i < QR_SIZE; i++) {
    isFunc[8][i] = true;
    isFunc[i][8] = true;
  }

  // Zigzag data placement
  let bitIdx = 0;
  let upward = true;
  for (let right = QR_SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < QR_SIZE; step++) {
      const r = upward ? QR_SIZE - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunc[r][c] && bitIdx < streamBits.length) {
          base[r][c] = streamBits[bitIdx++] === 1;
        }
      }
    }
    upward = !upward;
  }

  let bestMatrix = base;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row, r) =>
      row.map((val, c) => (isFunc[r][c] ? val : applyMaskCondition(mask, r, c) ? !val : val))
    );
    const fmt = encodeFormatBitsQ(mask);
    const bitAt = (pos: number) => ((fmt >> pos) & 1) === 1;

    // Copy 1: top-left
    for (let i = 0; i <= 5; i++) candidate[8][i] = bitAt(14 - i);
    candidate[8][7] = bitAt(8);
    candidate[8][8] = bitAt(7);
    candidate[7][8] = bitAt(6);
    for (let i = 0; i <= 5; i++) candidate[5 - i][8] = bitAt(5 - i);

    // Copy 2: bottom-left & top-right
    for (let i = 0; i <= 6; i++) candidate[QR_SIZE - 1 - i][8] = bitAt(14 - i);
    for (let i = 0; i <= 7; i++) candidate[8][QR_SIZE - 8 + i] = bitAt(7 - i);

    const score = evaluatePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMatrix = candidate;
    }
  }

  return bestMatrix;
}

interface PayAndStartProps {
  station: Station;
  slotNumber: number;
  vehicle: VehicleProfile;
  targetPercent: number;
  driverType: DriverType;
  condition: ConditionMode;
  lang: Language;
  fidelity?: FidelityMode;
  onBackDetails: () => void;
  onCopyUpiId?: () => void;
  onStartCharging: (params: { upiApp: UpiApp; passOptedIn: boolean }) => void;
}

export function PayAndStart({
  station,
  slotNumber,
  vehicle,
  targetPercent,
  driverType,
  condition,
  lang,
  fidelity = 'hifi',
  onBackDetails,
  onCopyUpiId,
  onStartCharging,
}: PayAndStartProps) {
  const [passOptedIn, setPassOptedIn] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const startTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const isLofi = fidelity === 'lofi';

  const qrMatrix = useMemo(() => buildQrV5QMatrix(UPI_QR_URI), []);

  useEffect(() => {
    return () => {
      if (startTimerRef.current !== null) {
        window.clearTimeout(startTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const estimate = computeSessionFinancials(
    vehicle,
    station.ratePerUnit,
    18,
    targetPercent,
    condition,
    passOptedIn
  );

  const handleCopyUpi = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(UPI_ID).catch(() => {});
      } else {
        const el = document.createElement('textarea');
        el.value = UPI_ID;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
    } catch {
      // Clipboard access optional in restricted embeds
    }
    setCopiedUpi(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedUpi(false), 2000);
    onCopyUpiId?.();
  };

  const handleStartClick = () => {
    if (isStarting) return;
    setIsStarting(true);
    startTimerRef.current = window.setTimeout(() => {
      onStartCharging({
        upiApp: 'gpay',
        passOptedIn,
      });
    }, 950);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-6 lg:px-8 py-8">
      <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
        <button
          type="button"
          onClick={onBackDetails}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#BE185D] hover:underline cursor-pointer rounded-full transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{txt(T.s3.backDetails, lang)}</span>
        </button>

        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-pink-100/90 p-7 sm:p-9 lux-pink-shadow space-y-7">
          {/* 1. Selected Charger Ready */}
          <div className="p-5 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#10B981] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#6B525E]">{txt(station.name, lang)}</p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#26131D] mt-0.5 flex flex-wrap items-center gap-2 tabular-nums">
                <PlugZap className="w-5 h-5 text-[var(--accent-pink)] shrink-0" />
                <span>
                  {txt(T.s2.slotWord, lang)} #{slotNumber} • {txt(T.s3.readyTitle, lang)} •{' '}
                  {txt(T.s3.fitsYour, lang)} {vehicle.name}
                </span>
              </h1>
            </div>
          </div>

          {/* 2. Unshaded Warning, Transparent Rate & UPI QR Payment */}
          <div className="space-y-4">
            {!station.hasShed && (
              <div
                className={`p-3.5 rounded-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold ${
                  isLofi
                    ? 'bg-zinc-100 border-2 border-dashed border-zinc-900 text-zinc-900'
                    : 'bg-amber-50 border border-amber-300 text-amber-800'
                }`}
              >
                <span className="inline-flex items-center gap-1 shrink-0">
                  <AlertTriangle
                    className={`w-4 h-4 ${
                      isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                    }`}
                  />
                  <Sun
                    className={`w-4 h-4 ${
                      isLofi ? 'text-zinc-900' : 'text-amber-600 animate-pulse'
                    }`}
                  />
                </span>
                <span>
                  {isLofi
                    ? `${txt(T.noShed.lofiLabel, lang)} — ${txt(T.noShed.statement, lang)}`
                    : `⚠️ ${txt(T.noShed.statement, lang)}`}
                </span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-[#FCE7F3]/75 border border-pink-100/90 flex flex-wrap items-center justify-between gap-3 text-sm sm:text-base font-bold text-[#26131D] tabular-nums">
              <span>
                ₹{station.ratePerUnit} / {txt(T.s1.unitText, lang)}
              </span>
              <span className="text-[#BE185D]">
                {txt(T.s3.estPrefix, lang)} ₹{formatRupees(estimate.totalInr)} ({txt(T.s3.toTarget, lang)}{' '}
                {targetPercent}%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#047857] whitespace-nowrap">
                <Wallet className="w-4 h-4" />
                {txt(T.s3.noWallet, lang)}
              </span>
            </div>

            {driverType === 'fleet' ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3.5 text-[#065F46]">
                <Briefcase className="w-6 h-6 shrink-0 text-[#10B981]" />
                <p className="font-bold text-base">{txt(T.s3.fleetBox, lang)}</p>
              </div>
            ) : (
              <div
                className={`rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 ${
                  isLofi
                    ? 'bg-zinc-50 border-2 border-dashed border-zinc-900 text-zinc-900'
                    : 'bg-[#FFF6F9] border border-pink-100/90'
                }`}
              >
                {/* Left: Crisp Inline SVG QR Matrix with Subtle Pastel-Pink Scan Corner Brackets */}
                {isLofi ? (
                  <div
                    className="w-44 h-44 rounded-2xl bg-white border-2 border-dashed border-zinc-900 p-3 flex flex-col items-center justify-center gap-2 shrink-0 text-center"
                    aria-label={txt(T.s3.qrLofiLabel, lang)}
                  >
                    <svg viewBox="0 0 64 64" className="w-20 h-20 text-zinc-900" fill="none" aria-hidden="true">
                      <rect x="4" y="4" width="20" height="20" stroke="currentColor" strokeWidth="3" strokeDasharray="4 2" />
                      <rect x="10" y="10" width="8" height="8" fill="currentColor" />
                      <rect x="40" y="4" width="20" height="20" stroke="currentColor" strokeWidth="3" strokeDasharray="4 2" />
                      <rect x="46" y="10" width="8" height="8" fill="currentColor" />
                      <rect x="4" y="40" width="20" height="20" stroke="currentColor" strokeWidth="3" strokeDasharray="4 2" />
                      <rect x="10" y="46" width="8" height="8" fill="currentColor" />
                      <rect x="30" y="30" width="10" height="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 2" />
                      <rect x="46" y="46" width="12" height="12" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 2" />
                    </svg>
                    <span className="text-[11px] font-extrabold tracking-wider text-zinc-900 leading-tight">
                      {txt(T.s3.qrLofiLabel, lang)}
                    </span>
                  </div>
                ) : (
                  <div className="relative p-4 rounded-2xl bg-white border border-pink-100/90 shadow-[0_12px_32px_rgba(236,72,153,0.07)] shrink-0">
                    {/* Subtle Pastel-Pink Scan Corner Brackets */}
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#EC4899]/75 rounded-tl-lg" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#EC4899]/75 rounded-tr-lg" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#EC4899]/75 rounded-bl-lg" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#EC4899]/75 rounded-br-lg" />

                    <svg
                      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
                      shapeRendering="crispEdges"
                      className="w-36 h-36 sm:w-40 sm:h-40 block"
                      role="img"
                      aria-label={`${txt(T.s3.qrHeading, lang)} — ${UPI_ID}`}
                    >
                      <rect width={QR_SIZE} height={QR_SIZE} fill="#FFFFFF" />
                      {qrMatrix.map((row, r) =>
                        row.map((dark, c) =>
                          dark ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c}
                              y={r}
                              width={1}
                              height={1}
                              fill="#26131D"
                            />
                          ) : null
                        )
                      )}
                    </svg>

                    {/* Tiny Pink UPI / Bolt Badge in Center */}
                    <div
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white border border-pink-100/90 shadow-xs text-[10px] font-extrabold tracking-tight text-[#BE185D]">
                        <Zap className="w-2.5 h-2.5 text-[var(--accent-pink)] fill-[var(--accent-pink)]" />
                        UPI
                      </span>
                    </div>
                  </div>
                )}

                {/* Right: Heading, Supported App Pills, Dynamic Amount, UPI ID Copy & Reassurance */}
                <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <QrCode
                      className={`w-5 h-5 shrink-0 ${
                        isLofi ? 'text-zinc-900' : 'text-[var(--accent-pink)]'
                      }`}
                    />
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#26131D]">
                      {txt(T.s3.qrHeading, lang)}
                    </h2>
                  </div>

                  {/* Supported App Pills */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    {SUPPORTED_UPI_APPS.map((app) => (
                      <span
                        key={app}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                          isLofi
                            ? 'bg-white border border-dashed border-zinc-800 text-zinc-900'
                            : 'bg-white border border-pink-100/90 text-[#6B525E]'
                        }`}
                      >
                        {app}
                      </span>
                    ))}
                  </div>

                  {/* Dynamic Amount & Zero Wallet Pill */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold tabular-nums whitespace-nowrap ${
                        isLofi
                          ? 'bg-zinc-200 border border-dashed border-zinc-900 text-zinc-900'
                          : 'bg-[#FCE7F3] border border-pink-100/90 text-[#BE185D]'
                      }`}
                    >
                      <span>
                        {txt(T.s3.estPrefix, lang)} ₹{formatRupees(estimate.totalInr)}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className={isLofi ? 'text-zinc-900' : 'text-[#047857]'}>
                        {txt(T.s3.noWallet, lang)}
                      </span>
                    </span>
                  </div>

                  {/* UPI ID with 1-Click Copy Icon */}
                  <div className="flex items-center justify-center sm:justify-start">
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      aria-label={txt(T.s3.copyUpiBtn, lang)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400 ${
                        isLofi
                          ? 'bg-white border-2 border-dashed border-zinc-900 text-zinc-900 hover:bg-zinc-100'
                          : 'bg-white hover:bg-[#FCE7F3]/50 border border-pink-100/90 text-[#26131D]'
                      }`}
                    >
                      <span
                        className={`text-[11px] uppercase tracking-wide font-bold ${
                          isLofi ? 'text-zinc-700' : 'text-[#6B525E]'
                        }`}
                      >
                        {txt(T.s3.upiIdLabel, lang)}:
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          isLofi ? 'text-zinc-900' : 'text-[#BE185D]'
                        }`}
                      >
                        {UPI_ID}
                      </span>
                      {copiedUpi ? (
                        <span
                          className={`inline-flex items-center gap-1 whitespace-nowrap ${
                            isLofi ? 'text-zinc-900' : 'text-[#047857]'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          <span className="text-xs">{txt(T.s3.copiedLabel, lang)}</span>
                        </span>
                      ) : (
                        <Copy
                          className={`w-4 h-4 ${
                            isLofi ? 'text-zinc-900' : 'text-[var(--accent-pink)]'
                          }`}
                        />
                      )}
                    </button>
                  </div>

                  {/* Clear 1-line Reassurance */}
                  <p className="text-xs sm:text-sm font-medium text-[#6B525E] leading-relaxed">
                    {txt(T.s3.qrReassurance, lang)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Optional Unchecked Monthly Pass */}
          <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF6F9] border border-pink-100/90 cursor-pointer transition-colors duration-200 hover:border-[#F9D0E2]">
            <input
              type="checkbox"
              checked={passOptedIn}
              onChange={(e) => setPassOptedIn(e.target.checked)}
              className="w-5 h-5 mt-0.5 accent-[var(--accent-pink)] cursor-pointer shrink-0"
            />
            <div>
              <span className="text-sm font-semibold text-[#26131D] block">
                {txt(T.s3.monthlyPass, lang)}
              </span>
              {passOptedIn && (
                <span className="text-xs font-bold text-[#10B981] mt-1 block">
                  {txt(T.s3.monthlyPassNote, lang)}
                </span>
              )}
            </div>
          </label>
        </div>

        {/* ONE Big Light Pink CTA (56px) Clearly Separated Below Card */}
        <button
          type="button"
          disabled={isStarting}
          onClick={handleStartClick}
          className="w-full h-14 rounded-full bg-[var(--accent-pink)] hover:bg-[var(--accent-pink-hover)] disabled:opacity-80 text-white text-lg font-bold shadow-lg shadow-[#EC4899]/25 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer focus-visible:ring-2 focus-visible:ring-pink-400"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{txt(T.s3.starting, lang)}</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>{txt(T.s3.cta, lang)}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
