import { Download, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../utils/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Pasang aplikasi SAT-SET-CAT ke layar utama"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#1E2B25] font-semibold text-[#E6CB7A] transition-colors hover:border-[#D4AF37] hover:bg-[#293A32] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
        }`}
      >
        <Download className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Panduan pasang aplikasi di iPhone atau iPad"
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#1E2B25] font-semibold text-[#E6CB7A] transition-colors hover:border-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
          <span>Install iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/40 bg-[#16201C] p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 id="ios-install-title" className="font-display text-lg font-bold text-[#F2F4EF]">
                    Pasang di iPhone / iPad
                  </h3>
                  <p className="text-xs text-[#B8C7BC]">
                    Akses 2.040 soal CPNS langsung dari Layar Utama.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan instalasi iOS"
                  className="rounded-lg p-1.5 text-[#7F9486] hover:bg-[#1E2B25] hover:text-[#F2F4EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="space-y-2.5 rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-4 text-xs leading-relaxed text-[#E5ECE7]">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#D4AF37]">1.</span>
                  <span>
                    Ketuk ikon <strong className="inline-flex items-center gap-1 text-[#E6CB7A]">Bagikan <Share className="h-3 w-3" /></strong> di bilah bawah Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#D4AF37]">2.</span>
                  <span>
                    Gulir ke bawah lalu pilih <strong className="text-[#E6CB7A]">Tambahkan ke Layar Utama</strong> (Add to Home Screen).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#D4AF37]">3.</span>
                  <span>
                    Ketuk <strong className="text-[#E6CB7A]">Tambah</strong> untuk membuka SAT-SET-CAT seperti aplikasi native.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
