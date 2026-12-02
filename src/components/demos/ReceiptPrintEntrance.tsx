import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Printer } from 'lucide-react';
import { optimizedImageSrcSet } from '../../data/optimizedImages';
import { ReceiptPrinter } from './InvitationMotifs';

interface ReceiptPrintEntranceProps {
  names: readonly [string, string];
  date: string;
  dateLabel: string;
  guestName?: string;
  guestGreeting: 'formal' | 'friendly';
  portrait?: string;
  portraitPosition?: string;
  withMusic: boolean;
  duration: number;
  unified?: boolean;
  onReveal: () => void;
}

export function ReceiptPrintEntrance({
  names, date, dateLabel, guestName, guestGreeting, portrait, portraitPosition, withMusic, duration, unified, onReveal,
}: ReceiptPrintEntranceProps) {
  const [printing, setPrinting] = useState(false);
  const started = useRef(false);
  const revealed = useRef(false);
  const reveal = useRef(onReveal);

  useEffect(() => { reveal.current = onReveal; }, [onReveal]);

  function finish() {
    if (revealed.current) return;
    revealed.current = true;
    reveal.current();
  }

  useEffect(() => {
    if (!printing) return;
    // The animation normally completes the handoff. A timer covers a stylesheet
    // that did not load or browsers that suppress CSS animations in this tab.
    const timeout = window.setTimeout(finish, duration + 350);
    return () => window.clearTimeout(timeout);
  }, [printing, duration]);

  function print() {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    setPrinting(true);
  }

  const srcSet = optimizedImageSrcSet(portrait);
  const invitation = guestGreeting === 'friendly' ? 'Thân mời' : 'Trân trọng kính mời';

  return (
    <div className="invitation-gate mp-receipt-print" data-opening-style="receipt" data-opening-layout="receipt-roll"
      data-opening={printing ? 'opening' : 'closed'} data-v93-unified={unified||undefined} style={{ '--mp-receipt-duration': `${duration}ms` } as CSSProperties}
      role="region" aria-label="Mở thiệp mời cưới">
      <div className="mp-receipt-print__scene">
        <div className="mp-receipt-print__press" aria-hidden="true">
          <ReceiptPrinter/>
          <div className="mp-receipt-print__feed" onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'mp-receipt-print-feed') finish();
          }}>
            <div className="mp-receipt-print__clip">
              <div className="mp-receipt-print__paper">
                <p className="mp-receipt-print__serial"><span>WEDDING MP</span><span>LOVE NO. 01</span></p>
                <strong className="mp-receipt-print__title">LOVE RECEIPT</strong>
                <p className="mp-receipt-print__names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
                <time dateTime={date}>{dateLabel}</time>
                {portrait && <img className="mp-receipt-print__photo" src={portrait} srcSet={srcSet}
                  sizes={srcSet ? '(max-width: 480px) 67vw, 296px' : undefined}
                  style={{ objectPosition: portraitPosition || (srcSet ? 'center 28%' : 'center') }}
                  alt="" decoding="async" fetchPriority="high" draggable={false}/>}
                <p>{invitation} <strong>{guestName || 'bạn và người thương'}</strong></p>
                <div className="mp-receipt-print__barcode"/>
              </div>
            </div>
          </div>
        </div>

        <div className="mp-receipt-print__controls">
          {unified ? !printing && <div className="mp-v93-receipt-stub">
            <span aria-hidden="true">LOVE RECEIPT</span>
            <p className="mp-receipt-print__intro">{names[0]} <i>&amp;</i> {names[1]}</p>
            <time dateTime={date}>{dateLabel}</time>
            <p>{invitation} <strong>{guestName || 'bạn và người thương'}</strong></p>
          </div> : <p className="mp-receipt-print__intro">{names[0]} <i>&amp;</i> {names[1]}</p>}
          <button type="button" className="invitation-gate__open mp-receipt-print__button" aria-label="In thiệp"
            disabled={printing} aria-busy={printing || undefined} data-v6-start-music={withMusic || undefined} onClick={print}>
            <Printer size={19} aria-hidden="true"/>{printing ? 'Đang in thiệp…' : 'In thiệp'}
          </button>
        </div>
      </div>
    </div>
  );
}
