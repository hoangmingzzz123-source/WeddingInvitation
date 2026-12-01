import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { rememberMarketingSource } from './utils/marketingSource';
import { guideArticles } from './data/weddingGuide';
import { REAL_WEDDING_TEMPLATE_ID, REAL_WEDDING_URL, weddingTemplates } from './data/templates';

const productionUrl = 'https://wedding-invitation-mp.vercel.app';
const invitationDomain = (import.meta.env.VITE_PUBLIC_INVITATION_DOMAIN ?? '').toLowerCase().replace(/^\.+|\.+$/g, '');

function getCurrentRoute() {
  const hostname = window.location.hostname.toLowerCase();
  if (invitationDomain && hostname.endsWith(`.${invitationDomain}`)) {
    const slug = hostname.slice(0, -(invitationDomain.length + 1));
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return `/invite/${slug}`;
  }
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

function updateMeta(selector: string, attribute: string, value: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute(attribute, value);
}

const GuidePage = lazy(() => import('./components/ServiceContent').then(m=>({default:m.GuidePage})));
const PricingPage = lazy(() => import('./components/ServiceContent').then(m=>({default:m.PricingPage})));
const RequestTrackingPage = lazy(() => import('./components/RequestTrackingPage').then(m=>({default:m.RequestTrackingPage})));
const ReviewsPage = lazy(() => import('./components/ReviewPages').then(m=>({default:m.ReviewsPage})));
const ReviewSubmitPage = lazy(() => import('./components/ReviewPages').then(m=>({default:m.ReviewSubmitPage})));
const PoliciesPage = lazy(() => import('./components/PoliciesPage').then((module) => ({ default: module.PoliciesPage })));
const HomePage = lazy(() => import('./components/HomePage').then((module) => ({ default: module.HomePage })));
const TemplatesPage = lazy(() => import('./components/TemplatesPage').then((module) => ({ default: module.TemplatesPage })));
const FeaturesPage = lazy(() => import('./components/FeaturesPage').then((module) => ({ default: module.FeaturesPage })));
const InvitationCreatorPage = lazy(() => import('./components/InvitationCreator').then((module) => ({ default: module.InvitationCreatorPage })));
const LiveInvitationPreviewPage = lazy(() => import('./components/InvitationCreator').then((module) => ({ default: module.LiveInvitationPreviewPage })));
const GeneratedInvitationPage = lazy(() => import('./components/InvitationCreator').then((module) => ({ default: module.GeneratedInvitationPage })));
const CustomerRequestPage = lazy(() => import('./components/CustomerRequestPage').then((module) => ({ default: module.CustomerRequestPage })));
const PublicDemoPage = lazy(() => import('./components/PublicDemoPage').then((module) => ({ default: module.PublicDemoPage })));
const PublishedInvitationPage = lazy(() => import('./components/PublishedInvitationPage').then((module) => ({ default: module.PublishedInvitationPage })));
const AdminLoginPage = lazy(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminLoginPage })));
const AdminSetPasswordPage = lazy(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminSetPasswordPage })));
const AdminDashboardPage = lazy(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminDashboardPage })));
const AdminGuidePage = lazy(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminGuidePage })));
const PublicRsvpSharePage = lazy(() => import('./components/PublicRsvpSharePage').then((module) => ({ default: module.PublicRsvpSharePage })));
const PublicWishesSharePage = lazy(() => import('./components/PublicWishesSharePage').then((module) => ({ default: module.PublicWishesSharePage })));
const PublicInvitationTrackingPage = lazy(() => import('./components/PublicInvitationTrackingPage').then((module) => ({ default: module.PublicInvitationTrackingPage })));
const DemoShell = lazy(() => import('./components/DemoShell').then((module) => ({ default: module.DemoShell })));
const SignatureDemo = lazy(() => import('./components/demos/SignatureDemos').then((module) => ({ default: module.SignatureDemo })));

function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span />
      <p>Đang mở mẫu thiệp...</p>
    </div>
  );
}

function RealWeddingRedirect() {
  useEffect(() => {
    window.location.replace(REAL_WEDDING_URL);
  }, []);

  return (
    <main className="route-loader">
      <p>Đang mở thiệp Hà Phương &amp; Hoàng Minh...</p>
      <a href={REAL_WEDDING_URL}>Mở website thiệp cưới</a>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <p>404</p>
      <h1>Trang bạn tìm không còn ở đây</h1>
      <span>Hãy quay về thư viện để tiếp tục khám phá các mẫu thiệp.</span>
      <button type="button" onClick={() => navigateTo('/templates')}>Xem thư viện mẫu</button>
    </main>
  );
}

function getLocationKey() {
  return window.location.pathname + window.location.search + window.location.hash;
}

// Wait for a lazy page to mount before jumping to an anchor from another route.
function RouteScroll({ locationKey }: { locationKey: string }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const hash = window.location.hash.slice(1);
      const target = hash && !hash.includes('=') ? document.getElementById(hash) : null;
      if (target) target.scrollIntoView({ behavior: 'instant' });
      else if (!hash || hash.startsWith('data=')) window.scrollTo({ top: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [locationKey]);
  return null;
}

export function Router() {
  const [locationKey, setLocationKey] = useState(getLocationKey);
  const currentRoute = getCurrentRoute();

  useEffect(() => {
    const syncLocation = () => setLocationKey(getLocationKey());
    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
    };
  }, []);

  useEffect(() => {
    if (!/^\/(admin|invite|preview|tracking|rsvp|wishes|tra-cuu)(\/|$)/.test(currentRoute)) rememberMarketingSource();
    const demoTemplate = weddingTemplates.find((template) => template.route === currentRoute);
    const invitationSlug = /^\/invite\/([a-z0-9-]+)$/i.exec(currentRoute)?.[1];
    let title = 'Wedding Invitation MP | Thiệp cưới online';
    let description = 'Thư viện thiệp cưới online cá nhân hóa, tối ưu điện thoại với album, RSVP, bản đồ và âm nhạc.';

    const guide = guideArticles.find(a => currentRoute === '/huong-dan/' + a.slug);
    if (guide) { title = guide.title + ' | Wedding Invitation MP'; description = guide.description;
    } else if (currentRoute === '/huong-dan') {title='Cẩm nang & hướng dẫn thiệp cưới | Wedding MP';description='Cách tạo thiệp online, chuẩn bị ảnh, gửi thiệp và quản lý khách mời.';
    } else if (currentRoute === '/bang-gia') {title='Bảng giá thiệp cưới online 109k–199k | Wedding MP';description='So sánh gói Basic, Premium và Diamond; lựa chọn phù hợp với ngày vui.';
    } else if (currentRoute === '/tra-cuu') {title='Tra cứu yêu cầu | Wedding MP';description='Theo dõi yêu cầu thiết kế bằng link riêng.';
    } else if (currentRoute === '/') {
      title = 'Wedding Invitation MP | Thiệp cưới online';
    } else if (['/dieu-khoan', '/chinh-sach-bao-mat', '/chinh-sach-dich-vu'].includes(currentRoute)) {
      title = `${currentRoute === '/dieu-khoan' ? 'Điều khoản sử dụng' : currentRoute === '/chinh-sach-bao-mat' ? 'Chính sách bảo mật' : 'Thanh toán & hỗ trợ'} | Wedding Invitation MP`;
      description = 'Thông tin dịch vụ, quyền riêng tư, thanh toán và hỗ trợ của Wedding Invitation MP.';
    } else if (currentRoute.startsWith('/danh-gia')) {
      title = 'Đánh giá khách hàng | Wedding Invitation MP';
      description = 'Đánh giá xác thực từ khách hàng đã sử dụng dịch vụ.';
    } else if (currentRoute === '/templates') {
      title = 'Thư viện mẫu thiệp cưới | Wedding Invitation MP';
      description = `Khám phá ${weddingTemplates.length} mẫu thiệp cưới online hiện đại, responsive và giàu tương tác.`;
    } else if (currentRoute === '/tinh-nang') {
      title = 'Tính năng thiệp cưới online | Wedding Invitation MP';
      description = 'Khám phá thiệp cưới cá nhân hóa, link riêng cho hai bên gia đình và khách mời, RSVP, bản đồ, album ảnh và các gói thiệp.';
    } else if (currentRoute === '/tao-thiep') {
      title = 'Tự tạo demo thiệp cưới | Wedding Invitation MP';
      description = 'Tạo nhanh bản demo thiệp cưới online từ thông tin và phong cách của bạn.';
    } else if (currentRoute === '/tao-thiep/preview') {
      title = 'Demo thiệp cưới | Wedding Invitation MP';
      description = 'Bản xem trước thiệp cưới online được cá nhân hóa.';
    } else if (currentRoute === '/yeu-cau-thiep') {
      title = 'Gửi yêu cầu làm thiệp | Wedding Invitation MP';
      description = 'Gửi thông tin ngày cưới để nhận bản demo thiệp online được cá nhân hóa.';
    } else if (currentRoute.startsWith('/preview/')) {
      title = 'Bản demo riêng | Wedding Invitation MP';
      description = 'Bản xem trước thiệp cưới dành riêng cho khách hàng.';
    } else if (invitationSlug) {
      title = 'Thiệp cưới | Wedding Invitation MP';
      description = 'Thiệp cưới cá nhân hóa dành cho khách mời.';
    } else if (/^\/(rsvp|wishes|tracking)\//.test(currentRoute)) {
      title = 'Theo dõi phản hồi | Wedding Invitation MP';
      description = 'Khu vực theo dõi phản hồi và lời chúc dành riêng cho cô dâu và chú rể.';
    } else if (currentRoute.startsWith('/admin')) {
      title = 'Quản trị | Wedding Invitation MP';
      description = 'Khu vực quản trị nội bộ.';
    } else if (demoTemplate) {
      title = `${demoTemplate.name} | Mẫu thiệp cưới MP`;
      description = demoTemplate.description;
    } else {
      title = 'Không tìm thấy trang | Wedding Invitation MP';
      description = 'Trang bạn tìm không tồn tại. Khám phá thư viện mẫu thiệp cưới online của Wedding Invitation MP.';
    }

    document.title = title;
    const publicUrl = invitationSlug && invitationDomain
      ? `https://${invitationSlug}.${invitationDomain}`
      : productionUrl + currentRoute;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      ?.setAttribute('href', publicUrl);
    updateMeta('meta[name="description"]', 'content', description);
    updateMeta('meta[property="og:title"]', 'content', title);
    updateMeta('meta[property="og:description"]', 'content', description);
    updateMeta('meta[property="og:url"]', 'content', publicUrl);
    updateMeta('meta[name="twitter:title"]', 'content', title);
    updateMeta('meta[name="twitter:description"]', 'content', description);
    const isIndexableRoute = Boolean(guide) || ['/huong-dan','/bang-gia'].includes(currentRoute) || currentRoute === '/'
      || ['/dieu-khoan', '/chinh-sach-bao-mat', '/chinh-sach-dich-vu'].includes(currentRoute)
      || currentRoute === '/danh-gia'
      || currentRoute === '/templates'
      || currentRoute === '/tinh-nang'
      || currentRoute === '/tao-thiep'
      || currentRoute === '/yeu-cau-thiep'
      || Boolean(demoTemplate);
    updateMeta(
      'meta[name="robots"]',
      'content',
      __SITE_INDEXABLE__ && isIndexableRoute ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    );
  }, [currentRoute]);

  const quickParams=new URLSearchParams(window.location.search);
  const isQuickView=window.parent!==window && quickParams.get('quick')==='1';
  const showEntrance=isQuickView&&quickParams.get('mode')!=='content';
  const demoRoutes = Object.fromEntries(
    weddingTemplates
      .filter((template) => Boolean(template.route))
      .map((template) => [template.route!, <SignatureDemo key={template.id} id={template.id} embedded={isQuickView} previewEntrance={showEntrance} />]),
  ) as Record<string, ReactNode>;

  const routes: Record<string, ReactNode> = {
    '/bang-gia': <PricingPage />,
    '/huong-dan': <GuidePage />,
    '/tra-cuu': <RequestTrackingPage />,
    ...Object.fromEntries(guideArticles.map(a=>['/huong-dan/'+a.slug,<GuidePage key={a.slug} article={a}/>])),
    '/danh-gia': <ReviewsPage />,
    '/danh-gia/gui': <ReviewSubmitPage />,
    '/': <HomePage />,
    '/dieu-khoan': <PoliciesPage path="/dieu-khoan" />,
    '/chinh-sach-bao-mat': <PoliciesPage path="/chinh-sach-bao-mat" />,
    '/chinh-sach-dich-vu': <PoliciesPage path="/chinh-sach-dich-vu" />,
    '/templates': <TemplatesPage key={locationKey} />,
    '/tinh-nang': <FeaturesPage />,
    '/tao-thiep': new URLSearchParams(window.location.search).get('template') === REAL_WEDDING_TEMPLATE_ID
      ? <RealWeddingRedirect />
      : <InvitationCreatorPage key={locationKey} />,
    '/demo/ha-phuong-hoang-minh-2026': <RealWeddingRedirect />,
    '/tao-thiep/live': <LiveInvitationPreviewPage />,
    '/tao-thiep/preview': <GeneratedInvitationPage key={locationKey} />,
    '/yeu-cau-thiep': <CustomerRequestPage key={locationKey} />,
    '/admin/login': <AdminLoginPage />,
    '/admin/setup-password': <AdminSetPasswordPage />,
    '/admin': <AdminDashboardPage />,
    '/admin/guide': <AdminGuidePage />,
    ...demoRoutes,
  };

  const previewToken = /^\/preview\/([a-f0-9]{48})$/i.exec(currentRoute)?.[1];
  const publishedSlug = /^\/invite\/([a-z0-9-]+)$/i.exec(currentRoute)?.[1];
  const rsvpShareToken = /^\/rsvp\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const wishesShareToken = /^\/wishes\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const trackingShareToken = /^\/tracking\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const page = previewToken
    ? <PublicDemoPage key={previewToken} token={previewToken} />
    : trackingShareToken ? <PublicInvitationTrackingPage key={trackingShareToken} token={trackingShareToken} />
      : rsvpShareToken ? <PublicRsvpSharePage key={rsvpShareToken} token={rsvpShareToken} />
      : wishesShareToken ? <PublicWishesSharePage key={wishesShareToken} token={wishesShareToken} />
        : publishedSlug ? <PublishedInvitationPage key={publishedSlug} slug={publishedSlug} />
      : Object.hasOwn(routes, currentRoute) ? routes[currentRoute] : <NotFoundPage />;

  return (
    <Suspense fallback={<RouteLoader />}>
      <RouteScroll locationKey={locationKey} />
      {currentRoute.startsWith('/demo/') ? isQuickView ? <div className="demo-page-content demo-page-content--signature quick-demo-canvas">{page}</div> : <DemoShell route={currentRoute}>{page}</DemoShell> : page}
    </Suspense>
  );
}

export function navigateTo(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
