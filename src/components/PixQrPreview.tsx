import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface PixQrPreviewProps {
  copiaECola: string;
  txid: string;
}

export const PixQrPreview: React.FC<PixQrPreviewProps> = ({ copiaECola, txid }) => {
  const [copied, setCopied] = useState(false);

  const matrix = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (startR: number, startC: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[startR + r][startC + c] = isBorder || isCenter;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < copiaECola.length; i++) {
      hash ^= copiaECola.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;

        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (hash & 1) === 1;
      }
    }

    return grid;
  }, [copiaECola]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copiaECola);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored in restricted frames
    }
  };

  return (
    <div className="bg-[#FAFAF9] border border-zinc-200 rounded-lg p-5 flex flex-col sm:flex-row items-center gap-6">
      <div className="p-3 bg-white border border-zinc-200 rounded-md shrink-0">
        <svg
          viewBox="0 0 21 21"
          className="w-36 h-36"
          role="img"
          aria-label={`QR Code Pix da cobrança ${txid}`}
        >
          <rect width="21" height="21" fill="#FFFFFF" />
          {matrix.map((row, r) =>
            row.map((filled, c) =>
              filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#18181B" /> : null
            )
          )}
        </svg>
      </div>

      <div className="flex-1 min-w-0 w-full">
        <p className="text-xs font-medium text-zinc-500">
          TXID Efí Bank: <span className="font-mono text-zinc-800">{txid}</span>
        </p>
        <p className="mt-1 text-sm font-semibold text-zinc-900">
          Escaneie o QR Code ou copie o código Pix
        </p>
        <div className="mt-3 p-2.5 bg-white border border-zinc-200 rounded-md font-mono text-[11px] text-zinc-600 break-all line-clamp-2">
          {copiaECola}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-amber-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Código Pix copiado' : 'Copiar Pix Copia e Cola'}</span>
        </button>
      </div>
    </div>
  );
};
