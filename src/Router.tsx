import { lazy, isValidElement, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { RouteStyleGate } from './components/RouteStyleGate';
import { routeStyleGroup } from './utils/routeStyles';
import { giftGuidePath } from './data/weddingGifts';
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

// Begin only the selected lazy module in parallel with its route CSS. Shared
// module promises are cached by the browser, not eagerly fetched for all routes.
const routePreloads=new Map<unknown,()=>void>();
function lazyPage<T extends ComponentType<any>>(factory:()=>Promise<{default:T}>){
  let pending:ReturnType<typeof factory>|undefined;
  const load=()=>pending??(pending=factory().catch(error=>{pending=undefined;throw error;}));
  const component=lazy(load);
  routePreloads.set(component,()=>{void load().catch(()=>undefined);});
  return component;
}

const GuidePage = lazyPage(() => import('./components/ServiceContent').then(m=>({default:m.GuidePage})));
const PricingPage = lazyPage(() => import('./components/ServiceContent').then(m=>({default:m.PricingPage})));
const RequestTrackingPage = lazyPage(() => import('./components/RequestTrackingPage').then(m=>({default:m.RequestTrackingPage})));
const ReviewsPage = lazyPage(() => import('./components/ReviewPages').then(m=>({default:m.ReviewsPage})));
const ReviewSubmitPage = lazyPage(() => import('./components/ReviewPages').then(m=>({default:m.ReviewSubmitPage})));
const PoliciesPage = lazyPage(() => import('./components/PoliciesPage').then((module) => ({ default: module.PoliciesPage })));
const HomePage = lazyPage(() => import('./components/HomePage').then((module) => ({ default: module.HomePage })));
const TemplatesPage = lazyPage(() => import('./components/TemplatesPage').then((module) => ({ default: module.TemplatesPage })));
const FeaturesPage = lazyPage(() => import('./components/FeaturesPage').then((module) => ({ default: module.FeaturesPage })));
const WeddingGiftsIntroPage = lazyPage(() => import('./components/gifts/WeddingGiftsIntroPage').then(m => ({ default: m.WeddingGiftsIntroPage })));
const WeddingGiftGuidePage = lazyPage(() => import('./components/gifts/WeddingGiftGuidePage').then(m => ({ default: m.WeddingGiftGuidePage })));
const InvitationCreatorPage = lazyPage(() => import('./components/InvitationCreator').then((module) => ({ default: module.InvitationCreatorPage })));
const LiveInvitationPreviewPage = lazyPage(() => import('./components/InvitationCreator').then((module) => ({ default: module.LiveInvitationPreviewPage })));
const GeneratedInvitationPage = lazyPage(() => import('./components/InvitationCreator').then((module) => ({ default: module.GeneratedInvitationPage })));
const CustomerRequestPage = lazyPage(() => import('./components/CustomerRequestPage').then((module) => ({ default: module.CustomerRequestPage })));
const PublicDemoPage = lazyPage(() => import('./components/PublicDemoPage').then((module) => ({ default: module.PublicDemoPage })));
const PublishedInvitationPage = lazyPage(() => import('./components/PublishedInvitationPage').then((module) => ({ default: module.PublishedInvitationPage })));
const AdminLoginPage = lazyPage(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminLoginPage })));
const AdminSetPasswordPage = lazyPage(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminSetPasswordPage })));
const AdminDashboardPage = lazyPage(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminDashboardPage })));
const AdminGiftsPage = lazyPage(() => import('./components/gifts/AdminGiftsPage').then(m => ({ default: m.AdminGiftsPage })));
const AdminGiftGuidePage = lazyPage(() => import('./components/gifts/AdminGiftGuidePage').then(m => ({ default: m.AdminGiftGuidePage })));
const AdminGiftsLink = lazyPage(() => import('./components/gifts/AdminGiftsPage').then(m => ({ default: m.AdminGiftsLink })));
const LiveGiftPage = lazyPage(() => import('./components/gifts/LiveGiftPage').then(m => ({ default: m.LiveGiftPage })));
const WeddingMemoriesPage = lazyPage(() => import('./components/gifts/WeddingMemoriesPage').then(m => ({ default: m.WeddingMemoriesPage })));
const GuestGiftPage = lazyPage(() => import('./components/gifts/GuestGiftPage').then(m => ({ default: m.GuestGiftPage })));
const AdminGuidePage = lazyPage(() => import('./components/admin/AdminPages').then((module) => ({ default: module.AdminGuidePage })));
const PublicRsvpSharePage = lazyPage(() => import('./components/PublicRsvpSharePage').then((module) => ({ default: module.PublicRsvpSharePage })));
const PublicWishesSharePage = lazyPage(() => import('./components/PublicWishesSharePage').then((module) => ({ default: module.PublicWishesSharePage })));
const PublicInvitationTrackingPage = lazyPage(() => import('./components/PublicInvitationTrackingPage').then((module) => ({ default: module.PublicInvitationTrackingPage })));
const DemoShell = lazyPage(() => import('./components/DemoShell').then((module) => ({ default: module.DemoShell })));
const SignatureDemo = lazyPage(() => import('./components/demos/SignatureDemos').then((module) => ({ default: module.SignatureDemo })));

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
    if (!/^\/(admin|invite|preview|tracking|rsvp|wishes|tra-cuu|gifts)(\/|$)/.test(currentRoute)) rememberMarketingSource();
    const demoTemplate = weddingTemplates.find((template) => template.route === currentRoute);
    const invitationSlug = /^\/invite\/([a-z0-9-]+)$/i.exec(currentRoute)?.[1];
    let title = 'Wedding Invitation MP | Thiệp cưới online';
    let description = 'Thư viện thiệp cưới online cá nhân hóa, tối ưu điện thoại với album, RSVP, bản đồ và âm nhạc.';

    const guide = guideArticles.find(a => currentRoute === '/huong-dan/' + a.slug);
    if (guide) { title = guide.title + ' | Wedding Invitation MP'; description = guide.description;
    } else if (currentRoute === '/huong-dan') {title='Cẩm nang & hướng dẫn thiệp cưới | Wedding MP';description='Cách tạo thiệp online, chuẩn bị ảnh, gửi thiệp và quản lý khách mời.';
    } else if (currentRoute === giftGuidePath) {
      title = 'Hướng dẫn sử dụng quà cưới | Wedding Invitation MP';
      description = 'Cách chọn quà và dùng Live Board, Photo Booth, Tường ảnh trong tiệc cưới. Hướng dẫn có minh họa cho chủ thiệp và khách mời.';
    } else if (currentRoute === '/bang-gia') {title='Bảng giá & ưu đãi thiệp cưới online | Wedding MP';description='So sánh gói Basic, Premium và Diamond; lựa chọn phù hợp với ngày vui.';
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
    } else if (currentRoute === '/tinh-nang/qua-cuoi') {
      title = 'Quà cưới & Live Board | Wedding Invitation MP';
      description = 'Khách quét QR để gửi lời chúc. Cô dâu và chú rể duyệt lời chúc rồi trình chiếu tại tiệc cưới với Live Board.';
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
    } else if (currentRoute.startsWith('/gifts/')) {
      title = currentRoute.startsWith('/gifts/live/') ? 'Live Board | Wedding Invitation MP'
        : currentRoute.startsWith('/gifts/memories/') ? 'Wedding Memories | Wedding Invitation MP' : 'Gửi lời chúc | Wedding Invitation MP';
      description = 'Lời chúc ngày cưới.';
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
    const isIndexableRoute = Boolean(guide) || ['/huong-dan','/bang-gia',giftGuidePath].includes(currentRoute) || currentRoute === '/'
      || ['/dieu-khoan', '/chinh-sach-bao-mat', '/chinh-sach-dich-vu'].includes(currentRoute)
      || currentRoute === '/danh-gia'
      || currentRoute === '/templates'
      || ['/tinh-nang','/tinh-nang/qua-cuoi'].includes(currentRoute)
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
    [giftGuidePath]: <WeddingGiftGuidePage />,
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
    '/tinh-nang/qua-cuoi': <WeddingGiftsIntroPage />,
    '/tao-thiep': new URLSearchParams(window.location.search).get('template') === REAL_WEDDING_TEMPLATE_ID
      ? <RealWeddingRedirect />
      : <InvitationCreatorPage key={locationKey} />,
    '/demo/ha-phuong-hoang-minh-2026': <RealWeddingRedirect />,
    '/tao-thiep/live': <LiveInvitationPreviewPage />,
    '/tao-thiep/preview': <GeneratedInvitationPage key={locationKey} />,
    '/yeu-cau-thiep': <CustomerRequestPage key={locationKey} />,
    '/admin/login': <AdminLoginPage />,
    '/admin/setup-password': <AdminSetPasswordPage />,
    '/admin': <><Suspense fallback={null}><AdminGiftsLink /></Suspense><AdminDashboardPage /></>,
    '/admin/gifts': <AdminGiftsPage />,
    '/admin/gifts/guide': <AdminGiftGuidePage />,
    '/admin/guide': <AdminGuidePage />,
    ...demoRoutes,
  };

  const previewToken = /^\/preview\/([a-f0-9]{48})$/i.exec(currentRoute)?.[1];
  const publishedSlug = /^\/invite\/([a-z0-9-]+)$/i.exec(currentRoute)?.[1];
  const rsvpShareToken = /^\/rsvp\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const wishesShareToken = /^\/wishes\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const trackingShareToken = /^\/tracking\/([a-f0-9-]{36})$/i.exec(currentRoute)?.[1];
  const liveGiftToken = /^\/gifts\/live\/([0-9a-f]{64})$/.exec(currentRoute)?.[1];
  const guestGiftSlug = /^\/gifts\/guest\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(currentRoute)?.[1];
  const memoryRoute = /^\/gifts\/memories\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/(chup-anh|trinh-chieu))?$/.exec(currentRoute);
  const memoryView = memoryRoute?.[2] === 'chup-anh' ? 'capture' : memoryRoute?.[2] === 'trinh-chieu' ? 'board' : 'tabs';
  const page = liveGiftToken ? <LiveGiftPage key={liveGiftToken} token={liveGiftToken} />
    : memoryRoute ? <WeddingMemoriesPage key={memoryRoute[0]} slug={memoryRoute[1]} view={memoryView} />
    : guestGiftSlug ? <GuestGiftPage key={guestGiftSlug} slug={guestGiftSlug} />
    : previewToken
    ? <PublicDemoPage key={previewToken} token={previewToken} />
    : trackingShareToken ? <PublicInvitationTrackingPage key={trackingShareToken} token={trackingShareToken} />
      : rsvpShareToken ? <PublicRsvpSharePage key={rsvpShareToken} token={rsvpShareToken} />
      : wishesShareToken ? <PublicWishesSharePage key={wishesShareToken} token={wishesShareToken} />
        : publishedSlug ? <PublishedInvitationPage key={publishedSlug} slug={publishedSlug} />
      : Object.hasOwn(routes, currentRoute) ? routes[currentRoute] : <NotFoundPage />;

  const pageType=isValidElement(page)?page.type:undefined;
  useEffect(()=>{
    routePreloads.get(pageType)?.();
    if(currentRoute.startsWith('/demo/')&&!isQuickView)routePreloads.get(DemoShell)?.();
  },[pageType,currentRoute,isQuickView]);

  return (
    <RouteStyleGate key={routeStyleGroup(currentRoute)} route={currentRoute} fallback={<RouteLoader />}>
    <Suspense fallback={<RouteLoader />}>
      <RouteScroll locationKey={locationKey} />
      {currentRoute.startsWith('/demo/') ? isQuickView ? <div className="demo-page-content demo-page-content--signature quick-demo-canvas">{page}</div> : <DemoShell route={currentRoute}>{page}</DemoShell> : page}
    </Suspense>
    </RouteStyleGate>
  );
}

export function navigateTo(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
