import {getStudioEdition} from '../data/studioEditions';
import {latestEntranceLabel} from '../utils/entranceLabels';
import {optimizedImageSrcSet} from '../data/optimizedImages';
import {PackagePrice} from './PackagePrice';
import { useEffect, useState, type CSSProperties } from 'react';
import { getTemplateDesign } from '../data/templateDesigns';
import { getSignatureV6Concept, getSignatureInteraction } from '../data/signatureExperience';
import { getInvitationArt } from '../data/invitationArtDirection';
import { RasterArtwork } from './demos/InvitationIllustrations';
import { ExternalLink, Eye, Heart, Sparkles, Star, WandSparkles, Plus, Check } from 'lucide-react';
import { navigateTo } from '../Router';
import { templateTierLabels, type WeddingTemplate } from '../data/templates';
import { trackEvent } from '../utils/analytics';
import {
  isTemplateFavorite,
  TEMPLATE_FAVORITES_EVENT,
  toggleTemplateFavorite,
} from '../utils/templateFavorites';
import { TemplateQuickView } from './TemplateQuickView';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface TemplateCardProps {
  template: WeddingTemplate;
  priority?: boolean;
  compare?:{selected:boolean;full:boolean;toggle:()=>void};
}

export function TemplateCard({ template, priority = false, compare }: TemplateCardProps) {
  const href = template.externalUrl ?? template.route ?? '#';
  const isExternal = Boolean(template.externalUrl);
  const design = !isExternal && template.route ? getTemplateDesign(template.id) : undefined;
  const identity = design ? getInvitationArt(design.layout) : undefined;
  const concept=getSignatureV6Concept(template.id);
  const studioEdition = getStudioEdition(template.id);
  const action=design?getSignatureInteraction(design.layout):undefined;
  const [isFavorite, setIsFavorite] = useState(() => isTemplateFavorite(template.id));

  useEffect(() => {
    const syncFavorite = () => setIsFavorite(isTemplateFavorite(template.id));
    window.addEventListener(TEMPLATE_FAVORITES_EVENT, syncFavorite);
    window.addEventListener('storage', syncFavorite);
    return () => {
      window.removeEventListener(TEMPLATE_FAVORITES_EVENT, syncFavorite);
      window.removeEventListener('storage', syncFavorite);
    };
  }, [template.id]);

  const toggleFavorite = () => {
    const nextFavoriteState = toggleTemplateFavorite(template.id);
    setIsFavorite(nextFavoriteState);
    trackEvent('template_favorite_toggle', {
      template_id: template.id,
      is_favorite: nextFavoriteState,
      source: 'template_card',
    });
  };

  return (
    <article className={`template-card template-card--${template.tier}${template.realWedding ? ' template-card--real' : ''}${studioEdition ? ' template-card--studio-edition' : ''}`}>
      <button
        type="button"
        className={`template-card__favorite${isFavorite ? ' is-active' : ''}`}
        onClick={toggleFavorite}
        aria-label={isFavorite ? `Bỏ lưu mẫu ${template.name}` : `Lưu mẫu ${template.name}`}
        aria-pressed={isFavorite}
        title={isFavorite ? 'Bỏ khỏi mẫu đã lưu' : 'Lưu mẫu yêu thích'}
      >
        <Heart aria-hidden="true" fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
      <a
        className="template-card__link"
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        aria-label={`Xem mẫu ${template.name}${isExternal ? ' trong tab mới' : ''}`}
        onClick={(event) => {
          trackEvent('template_open', {
            template_id: template.id,
            template_tier: template.tier,
            is_external: isExternal,
          });
          if (!isExternal && template.route) {
            event.preventDefault();
            navigateTo(template.route);
          }
        }}
      >
        <div className="template-card__media">
          <ImageWithFallback
            src={template.thumbnail}
            srcSet={template.thumbnailSrcSet ?? optimizedImageSrcSet(template.thumbnail)}
            sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 960px) calc((100vw - 3.5rem) / 2), (max-width: 1280px) calc((100vw - 7rem) / 3), 400px"
            width={800}
            height={1000}
            decoding="async"
            fallbackSrc="/images/vietnam-modern/atelier-00.webp"
            alt={`Ảnh xem trước mẫu thiệp ${template.name}`}
            className="template-card__image"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
          />
          <div className="template-card__shade" />

          <div className="template-card__badges">
            {template.recommended && <span className="template-card__badge template-card__badge--recommend"><Star aria-hidden="true" fill="currentColor" /> Recommend</span>}
            {template.isNew && <span className="template-card__badge template-card__badge--new">Mới</span>}
            {template.realWedding && (
              <span className="template-card__badge template-card__badge--real">
                <Sparkles aria-hidden="true" />
                Mẫu thực tế
              </span>
            )}
            <span className="template-card__badge template-card__badge--tier">
              {templateTierLabels[template.tier]} <PackagePrice tier={template.tier} compact/>
            </span>
          </div>

          <span className="template-card__preview">
            {isExternal ? <ExternalLink aria-hidden="true" /> : <Eye aria-hidden="true" />}
            {isExternal ? 'Mở website mẫu' : 'Xem demo'}
          </span>
        </div>

        <div className="template-card__content">
          <p className="template-card__eyebrow">{template.style}</p>
          {design&&(identity||concept)&&<div className="template-card__art-direction" style={{'--art-paper':design.palette[0],'--art-ink':design.palette[1],'--art-accent':design.palette[2]} as CSSProperties}>{!concept&&<RasterArtwork layout={design.layout}/>}<span>{action?.title??identity?.name??template.style}</span></div>}
          <h3>{template.name}</h3>
          <p className="template-card__description">{template.description}</p>
          <div className="template-card__features" aria-label="Tính năng nổi bật">
            {[...new Set([...(latestEntranceLabel(template) ? [latestEntranceLabel(template)!] : []), ...template.features])].slice(0, 4).map((feature) => (
              <span key={feature}>{feature}</span>
            ))}
          </div>
        </div>
      </a>
      <TemplateQuickView template={template}/>
      {compare&&!isExternal&&<button type="button" className="mp-v6-card-compare" disabled={compare.full&&!compare.selected} aria-pressed={compare.selected} aria-label={(compare.selected?'Bỏ so sánh ':'So sánh ')+template.name} onClick={compare.toggle}>{compare.selected?<Check size={16}/>:<Plus size={16}/>} {compare.selected?'Đã chọn so sánh':'So sánh'}</button>}
      {!isExternal && (
        <button
          type="button"
          className="template-card__customize"
          onClick={() => {trackEvent('template_customize_start',{template_id:template.id,template_tier:template.tier,source:'catalogue'});navigateTo(`/tao-thiep?template=${encodeURIComponent(template.id)}`)}}
        >
          <WandSparkles aria-hidden="true" /> Cá nhân hóa mẫu này
        </button>
      )}
    </article>
  );
}
