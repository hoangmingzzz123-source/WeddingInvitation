import {latestEntranceLabel} from '../utils/entranceLabels';
import {PackagePrice} from './PackagePrice';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUp, Filter, Heart, Search, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { navigateTo } from '../Router';
import {
  templateTierLabels,
  weddingTemplates,
  type TemplateTier,
} from '../data/templates';
import { DESIGN_FAMILY_LABELS, DESIGN_MOTION_LABELS, type DesignFamily, type DesignMotion } from '../data/templateDesigns';
import { TemplateCard } from './TemplateCard';
import { TemplateAdvisor, TemplateCompare } from './TemplateChoiceTools';
import { v6ColorLabels, type V6Color } from '../data/signatureExperience';
import { trackEvent } from '../utils/analytics';
import { InvitationCreationLauncher } from './InvitationCreationDialog';
import { readTemplateFavorites, TEMPLATE_FAVORITES_EVENT } from '../utils/templateFavorites';

type TierFilter = 'all' | TemplateTier;

const tierOrder: TierFilter[] = ['all', '109k', '159k', '199k'];

function readInitialTier(): TierFilter {
  const tier = new URLSearchParams(window.location.search).get('filter');
  return tier === '109k' || tier === '159k' || tier === '199k' ? tier : 'all';
}

export function TemplatesPage() {
  const [selectedTier, setSelectedTier] = useState<TierFilter>(readInitialTier);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [recommendedOnly, setRecommendedOnly] = useState(new URLSearchParams(window.location.search).get('recommended') === '1');
  const [family, setFamily] = useState<'all' | DesignFamily>('all');
  const [color,setColor]=useState<V6Color|'all'>('all');
  const [motionGroup,setMotionGroup]=useState<DesignMotion|'all'>('all');
  const [compareIds,setCompareIds]=useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState(() => readTemplateFavorites());

  useEffect(() => {
    document.title = 'Thư viện mẫu thiệp cưới | Wedding Invitation MP';
    const handleScroll = () => setShowBackToTop(window.scrollY > 640);
    const syncFavorites = () => setFavoriteIds(readTemplateFavorites());
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener(TEMPLATE_FAVORITES_EVENT, syncFavorites);
    window.addEventListener('storage', syncFavorites);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener(TEMPLATE_FAVORITES_EVENT, syncFavorites);
      window.removeEventListener('storage', syncFavorites);
    };
  }, []);

  const normalize=(text:string)=>text.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
  const filteredTemplates = useMemo(() => {
    const normalizedSearch = normalize(searchTerm.trim());

    return weddingTemplates.filter((template) => {
      const matchesTier = selectedTier === 'all' || template.tier === selectedTier;
      const matchesFavorite = !favoritesOnly || favoriteIds.includes(template.id);
      const matchesRecommendation = !recommendedOnly || template.recommended;
      const matchesFamily = family === 'all' || template.designFamily === family;
      const matchesSearch =
        !normalizedSearch ||
        normalize([template.name, template.style, template.description, latestEntranceLabel(template) ?? '', ...template.features].join(' '))
          .includes(normalizedSearch);

      return matchesTier && matchesFavorite && matchesRecommendation && matchesFamily && matchesSearch
        && (color==='all'||template.paletteGroup===color) && (motionGroup==='all'||template.motionGroup===motionGroup);
    });
  }, [favoriteIds, favoritesOnly, recommendedOnly, family, searchTerm, selectedTier,color,motionGroup]);

  const toggleCompare=(id:string)=>setCompareIds(ids=>ids.includes(id)?ids.filter(item=>item!==id):ids.length<3?[...ids,id]:ids);
  const selectTier = (tier: TierFilter) => {
    setSelectedTier(tier);
    const url = tier === 'all' ? '/templates' : `/templates?filter=${tier}`;
    window.history.replaceState({}, '', url);
  };

  return (
    <main className="templates-page">
      <header className="templates-header">
        <div className="templates-header__inner">
          <button className="templates-back" type="button" onClick={() => navigateTo('/')}>
            <ArrowLeft aria-hidden="true" />
            <span>Trang chủ</span>
          </button>
          <a
            className="templates-brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              navigateTo('/');
            }}
          >
            Wedding Invitation <span>MP</span>
          </a>
          <InvitationCreationLauncher>
            {(openOptions) => (
              <button type="button" className="templates-contact" onClick={openOptions}>
                Tạo thiệp riêng
              </button>
            )}
          </InvitationCreationLauncher>
        </div>
      </header>

      <section className="templates-hero" aria-labelledby="templates-title">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="templates-hero__content"
        >
          <p className="templates-kicker">
            <Sparkles aria-hidden="true" />
            Bộ sưu tập được tuyển chọn
          </p>
          <h1 id="templates-title">Chọn một thiết kế kể đúng câu chuyện của bạn</h1>
          <p>
            Khám phá {weddingTemplates.length} mẫu thiệp tối ưu cho điện thoại, từ tối giản,
            truyền thống đến trải nghiệm điện ảnh giàu tương tác.
          </p>
          <div className="templates-hero__stats" aria-label="Tổng quan thư viện mẫu">
            <span><strong>{weddingTemplates.length}</strong> mẫu đang hoạt động</span>
            <span><strong>3</strong> mức ngân sách</span>
            <span><strong>8</strong> phong cách thiết kế</span>
          </div>
          <div className="templates-hero__actions">
            <button type="button" onClick={() => document.querySelector('.templates-catalog')?.scrollIntoView({ behavior: 'smooth' })}>
              Khám phá bộ sưu tập
            </button>
            <InvitationCreationLauncher>
              {(openOptions) => (
                <button type="button" onClick={openOptions}>Tự tạo demo miễn phí</button>
              )}
            </InvitationCreationLauncher>
          </div>
        </motion.div>
      </section>

      <section className="templates-catalog" aria-label="Danh sách mẫu thiệp">
        <div className="templates-toolbar">
          <label className="templates-search">
            <Search aria-hidden="true" />
            <span className="visually-hidden">Tìm mẫu thiệp</span>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Tìm theo tên, phong cách, tính năng..."
            />
          </label>

          <div className="templates-filters" aria-label="Lọc theo gói">
            <button
              type="button"
              className={favoritesOnly ? 'is-active' : ''}
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((currentValue) => !currentValue)}
            >
              <Heart aria-hidden="true" fill={favoritesOnly ? 'currentColor' : 'none'} />
              Đã lưu
              <span>{favoriteIds.length}</span>
            </button>
            <button type="button" className={recommendedOnly ? 'is-active' : ''} aria-pressed={recommendedOnly} onClick={() => setRecommendedOnly(value => !value)}>
              <Star aria-hidden="true" fill={recommendedOnly ? 'currentColor' : 'none'} /> Recommend <span>{weddingTemplates.filter(item => item.recommended).length}</span>
            </button>
            {tierOrder.map((tier) => {
              const count = tier === 'all'
                ? weddingTemplates.length
                : weddingTemplates.filter((template) => template.tier === tier).length;
              const isActive = selectedTier === tier;
              const label = tier === 'all' ? 'Tất cả' : templateTierLabels[tier];

              return (
                <button
                  key={tier}
                  type="button"
                  className={isActive ? 'is-active' : ''}
                  aria-pressed={isActive}
                  onClick={() => selectTier(tier)}
                >
                  {tier === 'all' && <Filter aria-hidden="true" />}
                  {label}{tier !== 'all' && <PackagePrice tier={tier} compact/>}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="templates-style-filters" aria-label="Lọc phong cách">
          <button type="button" aria-pressed={family === 'all'} onClick={() => setFamily('all')}>Mọi phong cách</button>
          {(Object.entries(DESIGN_FAMILY_LABELS) as [DesignFamily, string][]).map(([id, label]) =>
            <button type="button" key={id} aria-pressed={family === id} onClick={() => setFamily(id)}>{label}</button>
          )}
        </div>
        <div className="mp-v6-template-filters">
          <label>Tông màu<select value={color} onChange={event=>setColor(event.target.value as typeof color)}><option value="all">Mọi tông màu</option>{Object.entries(v6ColorLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          <label>Hiệu ứng mở<select value={motionGroup} onChange={event=>setMotionGroup(event.target.value as typeof motionGroup)}><option value="all">Mọi hiệu ứng</option>{Object.entries(DESIGN_MOTION_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          <TemplateAdvisor onSelect={template=>{if(template.route){trackEvent('template_open',{template_id:template.id,template_tier:template.tier,source:'advisor'});navigateTo(template.route);}}}/>
        </div>
        <div className="templates-results" aria-live="polite">
          <p>
            Hiển thị <strong>{filteredTemplates.length}</strong> mẫu
            {searchTerm && <> cho “{searchTerm.trim()}”</>}
            {favoritesOnly && <> trong danh sách đã lưu</>}
            {recommendedOnly && <> được đề xuất</>}
            {family !== 'all' && <> · {DESIGN_FAMILY_LABELS[family]}</>}
          </p>
        </div>

        {filteredTemplates.length > 0 ? (
          <div className="templates-grid">
            {filteredTemplates.map((template, index) => (
              <div key={template.id}>
                <TemplateCard template={template} priority={index < 2} compare={{selected:compareIds.includes(template.id),full:compareIds.length>=3,toggle:()=>toggleCompare(template.id)}} />
              </div>
            ))}
          </div>
        ) : (
          <div className="templates-empty">
            <Search aria-hidden="true" />
            <h2>Chưa tìm thấy mẫu phù hợp</h2>
            <p>Thử một từ khóa khác hoặc xem lại toàn bộ bộ sưu tập.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFavoritesOnly(false);
                setRecommendedOnly(false);
                setFamily('all');setColor('all');setMotionGroup('all');
                selectTier('all');
              }}
            >
              Xem tất cả mẫu
            </button>
          </div>
        )}
      </section>

      <TemplateCompare ids={compareIds} onRemove={toggleCompare} onClear={()=>setCompareIds([])}/>
      {showBackToTop && (
        <button
          type="button"
          className="templates-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Quay lại đầu trang"
        >
          <ArrowUp aria-hidden="true" />
        </button>
      )}
    </main>
  );
}
