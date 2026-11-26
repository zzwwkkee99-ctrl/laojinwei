import React from 'react';
import { X } from 'lucide-react';
import { getMediaSrc } from '@/lib/media';
import type { ProductItem } from '@shared/domain/types';

export function LjwSeal({ size = 36 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 56 56"
      width={size}
      height={size}
      className="shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="52" height="52" rx="7" fill="#A83B2E" />
      <rect
        x="5"
        y="5"
        width="46"
        height="46"
        rx="5"
        fill="none"
        stroke="#F7F4EC"
        strokeWidth="1.2"
        strokeOpacity="0.78"
      />
      <text
        x="38"
        y="24"
        textAnchor="middle"
        fill="#F7F4EC"
        fontSize="16"
        fontWeight="700"
        fontFamily="Noto Serif SC, Songti SC, serif"
      >
        老
      </text>
      <text
        x="38"
        y="43"
        textAnchor="middle"
        fill="#F7F4EC"
        fontSize="16"
        fontWeight="700"
        fontFamily="Noto Serif SC, Songti SC, serif"
      >
        津
      </text>
      <text
        x="18"
        y="24"
        textAnchor="middle"
        fill="#F7F4EC"
        fontSize="16"
        fontWeight="700"
        fontFamily="Noto Serif SC, Songti SC, serif"
      >
        衛
      </text>
      <text
        x="18"
        y="43"
        textAnchor="middle"
        fill="#F7F4EC"
        fontSize="14"
        fontWeight="600"
        fillOpacity="0.92"
        fontFamily="Noto Serif SC, Songti SC, serif"
      >
        茶
      </text>
    </svg>
  );
}

export function FlavorRadarSvg({
  flavor,
}: {
  flavor: { aroma: number; mellow: number; endurance: number; sweetness: number };
}) {
  const cx = 80;
  const cy = 74;
  const maxR = 46;
  const top = cy - (flavor.aroma / 100) * maxR;
  const right = cx + (flavor.mellow / 100) * maxR;
  const bottom = cy + (flavor.endurance / 100) * maxR;
  const left = cx - (flavor.sweetness / 100) * maxR;
  const pts = `${cx},${top} ${right},${cy} ${cx},${bottom} ${left},${cy}`;

  return (
    <svg viewBox="0 0 160 148" className="w-40 h-36 mx-auto" aria-label="茶叶风味四维雷达图">
      {[0.33, 0.66, 1].map((scale) => {
        const r = maxR * scale;
        return (
          <polygon
            key={scale}
            points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
            fill="none"
            stroke="#D6CEBC"
            strokeWidth="1"
          />
        );
      })}
      <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#D6CEBC" strokeWidth="1" />
      <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#D6CEBC" strokeWidth="1" />
      <polygon points={pts} fill="rgba(46, 107, 86, 0.24)" stroke="#2E6B56" strokeWidth="1.8" />
      {[
        [cx, top],
        [right, cy],
        [cx, bottom],
        [left, cy],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#B68F4C" />
      ))}
      <text x={cx} y="16" textAnchor="middle" fontSize="10" fill="#192E28" fontWeight="600">
        花香 {flavor.aroma}
      </text>
      <text x="144" y={cy + 3} textAnchor="middle" fontSize="10" fill="#192E28" fontWeight="600">
        醇厚 {flavor.mellow}
      </text>
      <text x={cx} y="139" textAnchor="middle" fontSize="10" fill="#192E28" fontWeight="600">
        耐泡 {flavor.endurance}
      </text>
      <text x="16" y={cy + 3} textAnchor="middle" fontSize="10" fill="#192E28" fontWeight="600">
        回甘 {flavor.sweetness}
      </text>
    </svg>
  );
}

export function QrCodeSvg({ code, size = 128 }: { code: string; size?: number }) {
  // Deterministic visual QR matrix seeded from 6-digit verification code
  const seed = Array.from(code).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const cells: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const inFinder =
        (r < 3 && c < 3) || (r < 3 && c >= 8) || (r >= 8 && c < 3);
      if (inFinder) continue;
      const hash = ((seed + r * 17 + c * 29 + r * c * 7) % 11) > 4;
      if (hash) cells.push({ x: c, y: r });
    }
  }

  return (
    <svg
      viewBox="0 0 110 110"
      width={size}
      height={size}
      className="bg-white p-2 rounded border border-[#E4DFD3]"
      aria-label={`核销码 ${code}`}
    >
      {[
        [0, 0],
        [80, 0],
        [0, 80],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x + 2} y={y + 2} width="26" height="26" fill="none" stroke="#192E28" strokeWidth="4" />
          <rect x={x + 9} y={y + 9} width="12" height="12" fill="#192E28" />
        </g>
      ))}
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x * 10 + 1}
          y={cell.y * 10 + 1}
          width="8"
          height="8"
          rx="1"
          fill="#192E28"
        />
      ))}
    </svg>
  );
}

export function SunCodePosterModal({
  product,
  ambassadorName,
  scene,
  onClose,
}: {
  product: ProductItem;
  ambassadorName: string;
  scene: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
      <div className="w-full max-w-[340px] bg-[#F7F4EC] rounded-xl overflow-hidden border border-[#E4DFD3] shadow-2xl">
        <div className="relative h-44 bg-[#192E28]">
          <img
            src={getMediaSrc(product.imageKey)}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-90"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭分享海报"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#192E28] via-[#192E28]/60 to-transparent px-4 pt-8 pb-3 text-white">
            <div className="text-[11px] tracking-widest text-[#E5CFA2]">天津老津衛 · 津卫茶使专属荐茶卡</div>
            <div className="font-heritage text-base font-semibold mt-0.5">{product.name}</div>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <div className="text-xs text-[#52615A] leading-relaxed">
            {product.subtitle} · {product.scentCount}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#E4DFD3]">
            <div>
              <div className="text-xs text-[#52615A]">茶使 {ambassadorName} 推荐</div>
              <div className="text-lg font-semibold text-[#A83B2E] tabular-nums mt-0.5">
                ¥{(product.priceCents / 100).toFixed(2)}
              </div>
              <div className="text-[11px] font-mono text-[#52615A] mt-1">scene: {scene}</div>
            </div>
            <QrCodeSvg code={scene} size={82} />
          </div>
          <div className="text-[11px] text-[#52615A] bg-white border border-[#E4DFD3] rounded-md px-3 py-2 leading-relaxed">
            扫码直达商品页并锁定 30 天首次归因（严禁自买自佣 · 严格合规两级分销）。
          </div>
        </div>
      </div>
    </div>
  );
}
