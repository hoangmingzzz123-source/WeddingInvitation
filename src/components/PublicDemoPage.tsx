import { useEffect, useState } from 'react';
import { AlertCircle, Check, Clock3, LockKeyhole, Sparkles } from 'lucide-react';
import { navigateTo } from '../Router';
import { weddingTemplates } from '../data/templates';
import { weddingMusicUrlForTrack } from '../data/weddingMusic';
import { getPublicDemo } from '../lib/supabaseRest';
import type { DemoPhoto, PublicInvitationDemo } from '../types/admin';
import { configuredInvitationFamilies, orderedInvitationNames, resolveInvitationSide } from '../utils/invitationSide';
import { CustomTemplateRenderer } from './CustomTemplateRenderer';
import { SignatureDemo, type SignatureDemoCustomization } from './demos/SignatureDemos';

function dateLabel(value: string) {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day} · ${month} · ${year}` : value;
}

function photoPosition(photo?: DemoPhoto) {
  const percent = (value?: number) => `${Math.round(Math.max(0, Math.min(1, value ?? 0.5)) * 100)}%`;
  return `${percent(photo?.focalX)} ${percent(photo?.focalY)}`;
}

export function PublicDemoPage({ token }: { token: string }) {
  const [demo, setDemo] = useState<PublicInvitationDemo | null>(null);
  const [error, setError] = useState('');
  const [noticeAccepted, setNoticeAccepted] = useState(
    () => window.sessionStorage.getItem(`mp-demo-notice:${token}`) === 'accepted',
  );

  useEffect(() => {
    let active = true;
    getPublicDemo(token)
      .then((result) => { if (active) setDemo(result); })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Không thể mở bản demo.');
      });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!demo) {
      document.title = 'Đang mở bản demo | Wedding Invitation MP';
      return;
    }
    const [first, second] = orderedInvitationNames(demo.payload.brideName, demo.payload.groomName);
    document.title = `${first} & ${second} | Bản demo thiệp cưới`;
  }, [demo]);

  const acceptNotice = () => {
    window.sessionStorage.setItem(`mp-demo-notice:${token}`, 'accepted');
    setNoticeAccepted(true);
  };

  const payload = demo?.payload;
  const photos = [...(payload?.photos ?? [])].sort((a, b) => a.order - b.order);
  const cover = photos.find((photo) => photo.role === 'cover');
  const mainPhoto = photos.find((photo) => photo.role === 'main');
  const videoPhoto = photos.find((photo) => photo.role === 'video');
  const galleryPhotos = photos.filter((photo) => photo.role === 'gallery');
  const selectedGallery = galleryPhotos;
  const studio = payload?.studio;
  const templateTier = weddingTemplates.find((template) => template.id === demo?.templateId)?.tier ?? '109k';
  const familyVariant = resolveInvitationSide(studio);
  const customization: SignatureDemoCustomization = {
    tier: studio?.packageTier ?? templateTier,
    bride: payload?.brideName,
    groom: payload?.groomName,
    date: familyVariant?.weddingDate || payload?.weddingDate,
    dateLabel: dateLabel(familyVariant?.weddingDate || payload?.weddingDate || ''),
    ceremonyDateLabel: dateLabel(familyVariant?.ceremonyDate || familyVariant?.weddingDate || payload?.weddingDate || ''),
    receptionDateLabel: dateLabel(familyVariant?.receptionDate || familyVariant?.weddingDate || payload?.weddingDate || ''),
    time: payload?.weddingTime,
    ceremonyTime: familyVariant?.ceremonyTime || studio?.ceremonyTime || payload?.weddingTime,
    receptionTime: familyVariant?.receptionTime || studio?.receptionTime || payload?.weddingTime,
    hiddenSections: studio?.hiddenSections,
    venue: familyVariant?.venue || payload?.venue,
    address: familyVariant?.receptionAddress || payload?.address,
    ceremonyAddress: familyVariant?.ceremonyAddress || payload?.address,
    receptionAddress: familyVariant?.receptionAddress || payload?.address,
    city: studio?.city ?? 'Việt Nam',
    headerMonogramText: studio?.headerMonogramText,
    story: payload?.message,
    families: configuredInvitationFamilies(studio, payload),
    familyNote:studio?.familyNote,scheduleNote:studio?.scheduleNote,dressCode:studio?.dressCode,
    guestGuide:studio?.guestGuide,contactPhone:studio?.contactPhone,thankYouNote:studio?.thankYouNote,
    ceremonyTitle: familyVariant?.ceremonyTitle ?? studio?.ceremonyTitle,
    receptionTitle: familyVariant?.receptionTitle ?? studio?.receptionTitle,
    heroKicker: familyVariant?.heroKicker ?? studio?.heroKicker,
    albumTitle: studio?.albumTitle,
    timeLabel: studio?.timeLabel,
    venueLabel: studio?.venueLabel,
    signatureText: studio?.signatureText,
    theme: studio?.theme,
    fontStyle: studio?.packageTier === '109k' ? 'template' : studio?.fontStyle,
    musicUrl: studio?.packageTier === '109k'
      ? undefined
      : studio?.musicUrl ?? weddingMusicUrlForTrack(studio?.musicTrack, studio?.customMusicUrl),
    videoLink: studio?.videoLink,
    qrSeparateSides: studio?.qrSeparateSides,
    qrAccounts: studio?.qrAccounts,
    hero: cover?.url ?? payload?.coverUrl,
    heroPosition: cover ? photoPosition(cover) : undefined,
    mainPhoto: mainPhoto?.url,
    mainPhotoPosition: mainPhoto ? photoPosition(mainPhoto) : undefined,
    videoBackground: videoPhoto?.url,
    videoBackgroundPosition: videoPhoto ? photoPosition(videoPhoto) : undefined,
    gallery: selectedGallery.map((photo) => photo.url ?? '').filter(Boolean),
    galleryPositions: selectedGallery.map((photo) => photoPosition(photo)),
  };

  if (error) {
    return (
      <main className="public-demo-state">
        <AlertCircle aria-hidden="true" />
        <p>Không thể mở bản demo</p>
        <h1>{error}</h1>
        <button type="button" onClick={() => navigateTo('/')}>Về trang chủ</button>
      </main>
    );
  }

  if (!demo) {
    return (
      <main className="public-demo-state is-loading" role="status" aria-live="polite">
        <span />
        <p>Đang chuẩn bị bản demo dành riêng cho bạn...</p>
      </main>
    );
  }

  return (
    <main className={`public-customer-demo${noticeAccepted ? ' is-ready' : ' is-obscured'}`}>
      <div className="public-demo-watermark"><Sparkles aria-hidden="true" /> Bản demo · Không phải bản chính thức</div>
      {demo.customTemplate
        ? <CustomTemplateRenderer template={demo.customTemplate} payload={demo.payload} title={`Bản demo ${demo.customTemplate.name}`} />
        : <div className="demo-page-content demo-page-content--signature" data-template={demo.templateId}>
          <SignatureDemo
            id={demo.templateId}
            customization={customization}
            rsvpQuestions={studio?.rsvpQuestions ?? []}
            embedded
            showMusicPlayer
            startMusicOnFirstInteraction
          />
        </div>}

      {!noticeAccepted && (
        <div className="demo-consent" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="demo-consent-title">
            <span className="demo-consent__icon"><LockKeyhole aria-hidden="true" /></span>
            <p>Bản xem trước dành riêng cho bạn</p>
            <h1 id="demo-consent-title">Đây là bản demo thiệp cưới</h1>
            <span>
              Nội dung, hình ảnh và hiệu ứng có thể tiếp tục được tinh chỉnh trước khi xuất bản chính thức.
              Link này không được lập chỉ mục và có thể hết hạn.
            </span>
            {demo.note && <blockquote>{demo.note}</blockquote>}
            {demo.expiresAt && (
              <small><Clock3 aria-hidden="true" /> Có hiệu lực đến {new Date(demo.expiresAt).toLocaleDateString('vi-VN')}</small>
            )}
            <button type="button" onClick={acceptNotice} autoFocus>
              <Check aria-hidden="true" /> Tôi đã hiểu, xem bản demo
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
