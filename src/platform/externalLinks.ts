const ALLOWED_EXTERNAL_HOSTS: ReadonlySet<string> = new Set([
  'quran.com',
  'www.quran.com',
  'praytimes.org',
  'www.praytimes.org',
  'maps.apple.com',
  'haus-der-religionen.ch',
  'www.haus-der-religionen.ch',
  'ccisg.ch',
  'www.ccisg.ch',
  'iksb.ch',
  'www.iksb.ch',
  'islamy.ch',
  'www.islamy.ch',
  'ccmgl.ch',
  'www.ccmgl.ch',
  'meshira-luzern.ch',
  'www.meshira-luzern.ch',
]);

export type ExternalLinkResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: 'not-allowed' | 'open-failed' };

export interface ExternalUrlOpener {
  openURL(url: string): Promise<unknown>;
}

export function isAllowedExternalUrl(value: string): boolean {
  if (!value || value !== value.trim() || /[\u0000-\u001f\u007f]/u.test(value)) return false;

  try {
    const url = new URL(value);
    return url.protocol === 'https:'
      && url.username === ''
      && url.password === ''
      && url.port === ''
      && ALLOWED_EXTERNAL_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export async function openExternalLink(url: string, opener: ExternalUrlOpener): Promise<ExternalLinkResult> {
  if (!isAllowedExternalUrl(url)) return { ok: false, reason: 'not-allowed' };

  try {
    await opener.openURL(url);
    return { ok: true };
  } catch {
    return { ok: false, reason: 'open-failed' };
  }
}
