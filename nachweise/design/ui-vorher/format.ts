import { SWISS_MARKET } from '../config/market.ts';

export function clockTime(at: number): string {
  return new Date(at).toLocaleTimeString('de-CH', {
    timeZone: SWISS_MARKET.timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function duration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}
