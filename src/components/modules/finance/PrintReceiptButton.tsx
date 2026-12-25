"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";

export function PrintReceiptButton() {
  return (
    <div className="print:hidden flex items-center justify-between max-w-3xl mx-auto mb-6">
      <Link
        href="/finance"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-3.5 py-2 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Finance
      </Link>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2 transition-colors"
      >
        <Printer className="h-4 w-4" />
        Print / Save PDF
      </button>
    </div>
  );
}
