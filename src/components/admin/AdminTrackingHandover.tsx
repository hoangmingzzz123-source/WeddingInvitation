import * as Dialog from '@radix-ui/react-dialog';
import { Clipboard, Copy, Download, ExternalLink, Link2, LoaderCircle, Mail, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SupabaseRequestError } from '../../lib/supabaseRest';
import { mediaRequest } from '../../lib/customerPhotoUpload';
import './AdminTrackingHandover.css';

type SavedShare = { token: string; ownerProof: string };
type Props = {
  demoId: string;
  accessToken: string;
  invitationUrl?: string;
  couple: string;
  date: string;
  hasGuestRoster: boolean;
};

function linksFor(share: SavedShare) {
  const common = `${window.location.origin}/tracking/${encodeURIComponent(share.token)}`;
  return { common, owner: `${common}#owner=${encodeURIComponent(share.ownerProof)}` };
}

const title = 'Bàn giao website thiệp cưới';
const introduction = 'Chào hai bạn! Website thiệp cưới online của hai bạn đã sẵn sàng. Dưới đây là các đường dẫn để kiểm tra thiệp và gửi lời mời.';
const farewell = 'Cảm ơn hai bạn đã tin tưởng Wedding Invitation MP. Chúc hai bạn có một ngày cưới thật trọn vẹn!';
const letterStyle: CSSProperties = {
  boxSizing: 'border-box', width: '100%', maxWidth: 680, margin: '0 auto', padding: '24px 22px',
  backgroundColor: '#fffaf2', border: '1px solid #dbc9b1', borderRadius: 17,
  color: '#382622', fontFamily: 'Arial, sans-serif', fontSize: 15, lineHeight: 1.6, overflowWrap: 'anywhere',
};
const boxStyle: CSSProperties = { padding: '10px 13px', margin: '8px 0', backgroundColor: '#fff', border: '1px solid #e7d9ca', borderRadius: 9 };
const linkStyle: CSSProperties = { color: '#843d50', textDecoration: 'underline', overflowWrap: 'anywhere', wordBreak: 'break-word' };

function HandoverDialog({ invitationUrl, links, couple, date, hasGuestRoster }: {
  invitationUrl: string;
  links: ReturnType<typeof linksFor>;
  couple: string;
  date: string;
  hasGuestRoster: boolean;
}) {
  const article = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState('');
  const [allowManualCopy, setAllowManualCopy] = useState(false);
  const rows = [
    { label: 'Thiệp nhà gái', url: invitationUrl + '?side=bride' },
    { label: 'Thiệp nhà trai', url: invitationUrl + '?side=groom' },
    { label: 'Link quản lý riêng của hai bạn', url: links.owner },
  ];
  const tracking = 'Tại đây, hai bạn có thể xem RSVP, đọc lời chúc và mở Live Board nếu đã được cấp.';
  const roster = hasGuestRoster ? ' Danh sách khách mời riêng sẽ hiển thị khi đã thiết lập cho thiệp.' : '';
  const privacy = 'Giữ link quản lý riêng cho hai bạn. Khi gửi cho khách mời, chỉ gửi link thiệp nhà trai hoặc nhà gái.';
  const plain = [`💌 ${title.toUpperCase()}`, [couple, date].filter(Boolean).join(' · '), introduction,
    ...rows.map(({ label, url }, index) => `${index + 1}. ${label}\n${url}`),
    tracking + roster, 'Lưu ý: ' + privacy, farewell].filter(Boolean).join('\n\n');

  async function copy(formatted: boolean) {
    try {
      if (formatted && article.current && window.ClipboardItem && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([article.current.outerHTML], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        })]);
        setNotice('Đã sao chép bản có định dạng. Bạn có thể dán vào email hoặc Word.');
      } else {
        await navigator.clipboard.writeText(plain);
        setNotice(formatted ? 'Đã sao chép văn bản. Dùng Tải file HTML để giữ bố cục.' : 'Đã sao chép nội dung để dán vào Zalo hoặc tin nhắn.');
      }
      setAllowManualCopy(false);
    } catch {
      setAllowManualCopy(true);
      setNotice('Trình duyệt chưa cho phép sao chép. Bạn có thể chọn văn bản bên dưới hoặc tải file HTML.');
    }
  }

  function download() {
    if (!article.current) return;
    const file = new Blob([
      '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Bàn giao website thiệp cưới</title></head><body style="background:#f3ede5;margin:0;padding:18px 8px">',
      article.current.outerHTML, '</body></html>',
    ], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ban-giao-thiep-cuoi.html';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setNotice('Đã tải bản HTML. File có link quản lý riêng dành cho cô dâu/chú rể.');
  }

  return (
    <Dialog.Root onOpenChange={open => { if (open) { setNotice(''); setAllowManualCopy(false); } }}>
      <Dialog.Trigger asChild>
        <button className="mp-handover-trigger" type="button"><Mail size={18} aria-hidden="true"/> Bàn giao</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="mp-handover-overlay"/>
        <Dialog.Content className="mp-handover-dialog">
          <header className="mp-handover-top">
            <div>
              <Dialog.Title>Nội dung bàn giao</Dialog.Title>
              <Dialog.Description>Bản gửi riêng cho cô dâu và chú rể.</Dialog.Description>
            </div>
            <Dialog.Close asChild><button type="button" aria-label="Đóng nội dung bàn giao"><X size={20}/></button></Dialog.Close>
          </header>
          <div className="mp-handover-body">
            <article ref={article} style={letterStyle}>
              <p style={{ margin: 0, color: '#843d50', fontSize: 12, fontWeight: 700, letterSpacing: '0.09em' }}>WEDDING INVITATION MP</p>
              <h3 style={{ margin: '6px 0 1px', fontFamily: 'Georgia, serif', fontSize: 26, lineHeight: 1.2 }}>{title}</h3>
              {(couple || date) && <p style={{ margin: '6px 0 12px', color: '#843d50', fontWeight: 700 }}>{[couple, date].filter(Boolean).join(' · ')}</p>}
              <p style={{ margin: '12px 0' }}>{introduction}</p>
              {rows.map(({ label, url }, index) => <p key={label} style={boxStyle}>
                <strong>{index + 1}. {label}</strong><br/><a style={linkStyle} href={url} target="_blank" rel="noopener noreferrer">{url}</a>
              </p>)}
              <p style={{ margin: '12px 0' }}>{tracking}{roster}</p>
              <p style={{ ...boxStyle, backgroundColor: '#f8eee7', color: '#684334' }}><strong>Lưu ý</strong><br/>{privacy}</p>
              <p style={{ margin: '12px 0 0' }}>{farewell}</p>
            </article>
            {allowManualCopy && <textarea className="mp-handover-manual" aria-label="Nội dung để sao chép thủ công" rows={6} value={plain} readOnly onFocus={event => event.currentTarget.select()}/>}
          </div>
          <footer className="mp-handover-footer">
            <div className="mp-handover-actions">
              <button type="button" className="mp-handover-primary" onClick={() => void copy(true)}><Copy size={16} aria-hidden="true"/> Sao chép định dạng</button>
              <button type="button" onClick={() => void copy(false)}><Clipboard size={16} aria-hidden="true"/> Sao chép văn bản</button>
              <button type="button" onClick={download}><Download size={16} aria-hidden="true"/> Tải file HTML</button>
            </div>
            <p role="status">{notice || 'Dùng bản văn bản cho Zalo. File HTML giữ bố cục, màu, chữ đậm và link bấm được.'}</p>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AdminTrackingHandover({ demoId, accessToken, invitationUrl, couple, date, hasGuestRoster }: Props) {
  const [share, setShare] = useState<SavedShare | null>(null);
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    mediaRequest<{ token: string | null; ownerProof: string | null }>('get-invitation-tracking-share', { demoId }, accessToken)
      .then(result => {
        if (active) setShare(result.token && result.ownerProof ? { token: result.token, ownerProof: result.ownerProof } : null);
      })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Không tải được link theo dõi.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [demoId, accessToken]);

  async function prepare(rotate = false) {
    if (busy) return;
    if (rotate && (!share || !window.confirm('Đổi link sẽ làm cả link theo dõi và link quản lý cũ hết hiệu lực. Bạn muốn tiếp tục?'))) return;
    setBusy(true);
    setStatus('');
    setError('');
    try {
      const result = await mediaRequest<SavedShare>(
        rotate ? 'rotate-invitation-tracking-share' : 'create-invitation-tracking-share',
        { demoId, ...(rotate ? { expectedToken: share?.token } : {}) },
        accessToken,
      );
      setShare(result);
      setStatus(rotate ? 'Đã đổi link. Hãy gửi link quản lý mới cho hai bạn.' : 'Link theo dõi đã sẵn sàng.');
    } catch (reason) {
      if (reason instanceof SupabaseRequestError && reason.status === 409) setShare(null);
      setError(reason instanceof Error ? reason.message : 'Không xử lý được link theo dõi.');
    } finally {
      setBusy(false);
    }
  }

  async function copyLink(value: string) {
    setError('');
    try { await navigator.clipboard.writeText(value); setStatus('Đã sao chép link.'); }
    catch { setStatus('Hãy chọn link trong ô và sao chép thủ công.'); }
  }

  const links = share ? linksFor(share) : null;
  return (
    <section className="admin-demo-rsvp mp-handover-panel" aria-label="Link theo dõi và bàn giao">
      <header className="mp-handover-panel__head">
        <div><strong>Link theo dõi</strong><p>Link được lưu theo thiệp, có thể mở lại từ thiết bị khác.</p></div>
        {invitationUrl && links && !busy && <HandoverDialog invitationUrl={invitationUrl} links={links} couple={couple} date={date} hasGuestRoster={hasGuestRoster}/>}
        {!links && <button type="button" disabled={busy} onClick={() => void prepare()}>
          {busy ? <LoaderCircle className="is-spinning" aria-hidden="true"/> : <Link2 aria-hidden="true"/>}
          {busy ? 'Đang tải link…' : error ? 'Tải hoặc tạo link theo dõi' : 'Tạo link theo dõi'}
        </button>}
      </header>
      {links && <>
        <label className="admin-demo-rsvp__share-link">
          <span><ShieldCheck size={14} aria-hidden="true"/> Link quản lý riêng của cô dâu/chú rể</span>
          <div><input readOnly value={links.owner} aria-label="Link quản lý riêng" onFocus={event => event.currentTarget.select()}/>
            <button type="button" onClick={() => void copyLink(links.owner)} aria-label="Sao chép link quản lý riêng"><Clipboard aria-hidden="true"/></button>
            <a href={links.owner} target="_blank" rel="noopener noreferrer" aria-label="Mở link quản lý riêng"><ExternalLink aria-hidden="true"/></a></div>
        </label>
        <label className="admin-demo-rsvp__share-link">
          <span>Link theo dõi chỉ xem RSVP và lời chúc</span>
          <div><input readOnly value={links.common} aria-label="Link theo dõi chung" onFocus={event => event.currentTarget.select()}/>
            <button type="button" onClick={() => void copyLink(links.common)} aria-label="Sao chép link theo dõi chung"><Clipboard aria-hidden="true"/></button>
            <a href={links.common} target="_blank" rel="noopener noreferrer" aria-label="Mở link theo dõi chung"><ExternalLink aria-hidden="true"/></a></div>
        </label>
        <button type="button" className="mp-handover-rotate" disabled={busy} onClick={() => void prepare(true)}>Đổi link đã cấp</button>
      </>}
      {status && <p className="admin-demo-rsvp__status" role="status">{status}</p>}
      {error && <p className="admin-demo-rsvp__error" role="alert">{error}</p>}
    </section>
  );
}
