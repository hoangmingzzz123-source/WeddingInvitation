import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CustomInvitationTemplate, InvitationPayload } from '../types/admin';
import { resolveInvitationSide } from '../utils/invitationSide';

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function photoPosition(x?: number, y?: number) {
  const percent = (value?: number) => `${Math.round(Math.max(0, Math.min(1, value ?? 0.5)) * 100)}%`;
  return `${percent(x)} ${percent(y)}`;
}

function imageUrl(value: string) {
  try {
    const url = new URL(value, window.location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}

function buildSrcDoc(template: CustomInvitationTemplate, payload: InvitationPayload, sourceHtml: string) {
  const photos = [...(payload.photos ?? [])].sort((a, b) => a.order - b.order);
  const cover = photos.find((photo) => photo.role === 'cover');
  const mainPhoto = photos.find((photo) => photo.role === 'main');
  const videoPhoto = photos.find((photo) => photo.role === 'video');
  const gallery = photos.filter((photo) => photo.role === 'gallery');
  const studio = payload.studio;
  const allowedSections = new Set(['story', 'events', 'timeline', 'album', 'video', 'qr', 'guestbook', 'venue', 'rsvp']);
  const hiddenSectionStyles = (studio?.hiddenSections ?? [])
    .filter((section) => allowedSections.has(section))
    .map((section) => `[data-invitation-section="${section}"]{display:none!important}`)
    .join('');
  const familyVariant = resolveInvitationSide(studio);
  const weddingDate = familyVariant?.weddingDate || payload.weddingDate;
  const ceremonyDate = familyVariant?.ceremonyDate || familyVariant?.weddingDate || payload.weddingDate;
  const receptionDate = familyVariant?.receptionDate || familyVariant?.weddingDate || payload.weddingDate;
  const parsedDate = weddingDate ? new Date(`${weddingDate}T00:00:00`) : null;
  const weddingDateLabel = parsedDate && !Number.isNaN(parsedDate.getTime())
    ? new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(parsedDate)
    : weddingDate;
  const dateLabel = (value: string) => {
    const date = value ? new Date(`${value}T00:00:00`) : null;
    return date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(date)
      : value;
  };
  const values: Record<string, string> = {
    brideName: payload.brideName,
    groomName: payload.groomName,
    weddingDate,
    weddingDateLabel,
    ceremonyDate,
    ceremonyDateLabel: dateLabel(ceremonyDate),
    receptionDate,
    receptionDateLabel: dateLabel(receptionDate),
    weddingTime: payload.weddingTime,
    venue: familyVariant?.venue || payload.venue,
    brideVenue: studio?.brideVenue ?? '',
    groomVenue: studio?.groomVenue ?? '',
    address: familyVariant?.receptionAddress || payload.address,
    ceremonyAddress: familyVariant?.ceremonyAddress || payload.address,
    receptionAddress: familyVariant?.receptionAddress || payload.address,
    message: payload.message,
    story: payload.message,
    city: studio?.city ?? '',
    headerMonogramText: studio?.headerMonogramText ?? '',
    packageTier: studio?.packageTier ?? '',
    ceremonyTime: familyVariant?.ceremonyTime || studio?.ceremonyTime || payload.weddingTime,
    receptionTime: familyVariant?.receptionTime || studio?.receptionTime || payload.weddingTime,
    brideCeremonyTitle: studio?.brideCeremonyTitle ?? '',
    brideReceptionTitle: studio?.brideReceptionTitle ?? '',
    brideWeddingDate: studio?.brideWeddingDate || payload.weddingDate,
    brideWeddingDateLabel: dateLabel(studio?.brideWeddingDate || payload.weddingDate),
    brideCeremonyDate: studio?.brideCeremonyDate || studio?.brideWeddingDate || payload.weddingDate,
    brideCeremonyDateLabel: dateLabel(studio?.brideCeremonyDate || studio?.brideWeddingDate || payload.weddingDate),
    brideReceptionDate: studio?.brideReceptionDate || studio?.brideWeddingDate || payload.weddingDate,
    brideReceptionDateLabel: dateLabel(studio?.brideReceptionDate || studio?.brideWeddingDate || payload.weddingDate),
    brideCeremonyTime: studio?.brideCeremonyTime || studio?.ceremonyTime || payload.weddingTime,
    brideReceptionTime: studio?.brideReceptionTime || studio?.receptionTime || payload.weddingTime,
    brideCeremonyAddress: studio?.brideAddress || payload.address,
    brideReceptionAddress: studio?.brideReceptionAddress || studio?.brideAddress || payload.address,
    groomCeremonyTime: studio?.groomCeremonyTime || studio?.ceremonyTime || payload.weddingTime,
    groomReceptionTime: studio?.groomReceptionTime || studio?.receptionTime || payload.weddingTime,
    groomCeremonyAddress: studio?.groomAddress || payload.address,
    groomReceptionAddress: studio?.groomReceptionAddress || studio?.groomAddress || payload.address,
    groomCeremonyTitle: studio?.groomCeremonyTitle ?? '',
    groomReceptionTitle: studio?.groomReceptionTitle ?? '',
    groomWeddingDate: studio?.groomWeddingDate || payload.weddingDate,
    groomWeddingDateLabel: dateLabel(studio?.groomWeddingDate || payload.weddingDate),
    groomCeremonyDate: studio?.groomCeremonyDate || studio?.groomWeddingDate || payload.weddingDate,
    groomCeremonyDateLabel: dateLabel(studio?.groomCeremonyDate || studio?.groomWeddingDate || payload.weddingDate),
    groomReceptionDate: studio?.groomReceptionDate || studio?.groomWeddingDate || payload.weddingDate,
    groomReceptionDateLabel: dateLabel(studio?.groomReceptionDate || studio?.groomWeddingDate || payload.weddingDate),
    ceremonyTitle: familyVariant?.ceremonyTitle ?? studio?.ceremonyTitle ?? '',
    receptionTitle: familyVariant?.receptionTitle ?? studio?.receptionTitle ?? '',
    heroKicker: familyVariant?.heroKicker ?? studio?.heroKicker ?? '',
    albumTitle: studio?.albumTitle ?? '',
    timeLabel: studio?.timeLabel ?? '',
    venueLabel: studio?.venueLabel ?? '',
    signatureText: studio?.signatureText ?? '',
    videoLink: imageUrl(studio?.videoLink ?? ''),
    coverUrl: imageUrl(cover?.url ?? payload.coverUrl),
    coverPosition: photoPosition(cover?.focalX, cover?.focalY),
    mainUrl: imageUrl(mainPhoto?.url ?? ''),
    mainPosition: photoPosition(mainPhoto?.focalX, mainPhoto?.focalY),
    videoUrl: imageUrl(videoPhoto?.url ?? ''),
    videoPosition: photoPosition(videoPhoto?.focalX, videoPhoto?.focalY),
  };
  for (let index = 0; index < 7; index += 1) {
    const photo = gallery[index];
    values[`gallery${index + 1}Url`] = imageUrl(photo?.url ?? '');
    values[`gallery${index + 1}Position`] = photoPosition(photo?.focalX, photo?.focalY);
  }
  const expanded = sourceHtml.replace(/\{\{([A-Za-z0-9]+)\}\}/g, (match, key: string) =>
    key in values ? escapeHtml(values[key]) : match);
  const storageOrigin = new URL(template.assetBaseUrl).origin;
  const csp = [
    "default-src 'none'",
    `script-src 'unsafe-inline' ${storageOrigin}`,
    `style-src 'unsafe-inline' ${storageOrigin}`,
    `img-src data: blob: ${storageOrigin}`,
    `font-src data: ${storageOrigin}`,
    `media-src ${storageOrigin}`,
    "connect-src 'none'",
    "form-action 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    `base-uri ${storageOrigin}`,
  ].join('; ');
  const hiddenStyles = hiddenSectionStyles ? `<style>${hiddenSectionStyles}</style>` : '';
  const headContent = `<meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}"><base href="${escapeHtml(template.assetBaseUrl)}">${hiddenStyles}`;
  if (/<head\b[^>]*>/i.test(expanded)) return expanded.replace(/<head\b[^>]*>/i, (head) => `${head}${headContent}`);
  return `<!doctype html><html><head>${headContent}</head><body>${expanded}</body></html>`;
}

export function CustomTemplateRenderer({ template, payload, title, compact = false }: {
  template: CustomInvitationTemplate;
  payload: InvitationPayload;
  title: string;
  compact?: boolean;
}) {
  const [html, setHtml] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setHtml('');
    setError('');
    const entryUrl = new URL(template.entryFile.split('/').map(encodeURIComponent).join('/'), template.assetBaseUrl).href;
    fetch(entryUrl)
      .then(async (response) => {
        if (!response.ok) throw new Error('Không tải được file HTML của gói mẫu.');
        return response.text();
      })
      .then((source) => { if (active) setHtml(source); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Không thể tải gói mẫu.');
      });
    return () => { active = false; };
  }, [template.id, template.entryFile, template.assetBaseUrl]);

  if (error) return <div className="custom-template-state" role="alert">{error}</div>;
  if (!html) return <div className="custom-template-state" role="status">Đang tải mẫu {template.name}...</div>;

  const frameHtml = buildSrcDoc(template, payload, html);
  return <IsolatedTemplateFrame key={frameHtml} html={frameHtml} title={title} compact={compact}/>;
}

function IsolatedTemplateFrame({ html, title, compact }: { html: string; title: string; compact: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useLayoutEffect(() => {
    let sent = false;
    const ready = (event: MessageEvent) => {
      const target = frame.current?.contentWindow;
      if (sent || !target || event.source !== target || event.origin !== 'null' || event.data?.type !== 'mp-custom-template-ready') return;
      sent = true;
      // A sandboxed frame has an opaque origin. Send only to the verified
      // WindowProxy, once, and never include data in a URL.
      target.postMessage({ type: 'mp-custom-template-render', html }, '*');
    };
    window.addEventListener('message', ready);
    return () => window.removeEventListener('message', ready);
  }, [html]);
  return <iframe
    ref={frame}
    className={`custom-template-frame${compact ? ' is-compact' : ''}`}
    title={title}
    sandbox="allow-scripts"
    referrerPolicy="no-referrer"
    src="/custom-template-frame.html"
  />;
}
