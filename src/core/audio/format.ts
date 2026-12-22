import type { Recording } from './types';

let probe: HTMLAudioElement | null = null;

/** Address of the lightest format this browser reads. */
export function addressOf(recording: Recording): string {
  probe ??= new Audio();
  const format = recording.find((r) => probe?.canPlayType(r.type) !== '') ?? recording[0];
  return format?.url ?? '';
}
