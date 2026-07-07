"use client";

import { QRCodeSVG } from "qrcode.react";
import { useRef } from "react";

interface BarcodeProps {
  value: string;
  size?: number;
  label?: string;
}

export function Barcode({ value, size = 128, label }: BarcodeProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = ref.current?.innerHTML;
    if (!content) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>Print Label</title></head>
        <body style="display:flex;justify-content:center;align-items:center;height:100vh;">
          ${content}
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={ref}>
        <QRCodeSVG value={value} size={size} level="M" />
      </div>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <button
        onClick={handlePrint}
        className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-7 px-2.5 text-xs font-medium"
      >
        Print Label
      </button>
    </div>
  );
}
