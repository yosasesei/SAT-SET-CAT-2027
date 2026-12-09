import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../utils/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-[#D4AF37]/50 bg-[#16201C]/95 px-4 py-2.5 text-xs font-medium text-[#E6CB7A] shadow-xl backdrop-blur-sm md:bottom-4 md:left-4 md:right-auto"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
      <span>Mode Offline Aktif — Bank 2.040 soal tersimpan di perangkat tetap dapat digunakan.</span>
    </div>
  );
}
