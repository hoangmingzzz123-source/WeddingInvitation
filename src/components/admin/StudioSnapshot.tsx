import { useRef, useState } from 'react';
import { ArchiveRestore, Camera, ExternalLink } from 'lucide-react';
import { mediaRequest } from '../../lib/customerPhotoUpload';
import { readAdminSession, refreshAdminSession } from '../../lib/supabaseRest';
import type { AdminSession } from '../../types/admin';
import './StudioSnapshot.css';

type Snapshot = { capturedAt: string; source: 'publication' | 'current' };
type State = { snapshot: Snapshot | null };
type Restored = { demoId: string; publicToken: string; expiresAt: string };
const timestamp = (value: string) => new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date(value));

export function StudioSnapshot({ customerId, demoId, session, onRestored }: {
  customerId: string;
  demoId: string;
  session: AdminSession;
  onRestored: () => Promise<void>;
}) {
  const [state, setState] = useState<State>();
  const [restored, setRestored] = useState<Restored>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const restoreRequest = useRef<string | undefined>(undefined);

  async function run(action: 'state' | 'capture' | 'restore') {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    setError('');
    try {
      const active = await refreshAdminSession(readAdminSession() ?? session);
      if (action === 'restore') {
        restoreRequest.current ??= crypto.randomUUID();
        const draft = await mediaRequest<Restored>('studio-snapshot-restore', {
          customerId, demoId, requestId: restoreRequest.current,
        }, active.accessToken);
        setRestored(draft);
        restoreRequest.current = undefined;
        await onRestored();
      } else {
        setState(await mediaRequest<State>('studio-snapshot-' + action, { customerId, demoId }, active.accessToken));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không thể tải bản chốt Studio.');
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return <details className="admin-studio-snapshot admin-studio-snapshot--demo" onToggle={event => {
    if (event.currentTarget.open && !state) void run('state');
  }}>
    <summary>Bản chốt Studio</summary>
    {busy && <p role="status">Đang xử lý bản chốt…</p>}
    {error && <p role="alert">{error}</p>}
    {!state && error && <button type="button" onClick={() => void run('state')}>Tải lại</button>}
    {state?.snapshot ? <>
      <p>{state.snapshot.source === 'publication' ? 'Chốt khi tạo link chính thức' : 'Chốt nội dung hiện tại của thiệp cũ'} · {timestamp(state.snapshot.capturedAt)}</p>
      <p>Bản nháp mới giữ nội dung, ảnh và mẫu tại thời điểm chốt. Link chính thức, danh sách khách và phản hồi của thiệp gốc được giữ nguyên.</p>
      <button type="button" disabled={busy} onClick={() => void run('restore')}><ArchiveRestore aria-hidden="true"/> Khôi phục thành bản nháp mới</button>
    </> : state && <>
      <p>Thiệp này được bàn giao trước khi có tính năng lưu bản chốt. Có thể chốt nội dung hiện tại để dùng cho lần sau.</p>
      <button type="button" disabled={busy} onClick={() => void run('capture')}><Camera aria-hidden="true"/> Chốt nội dung hiện tại</button>
    </>}
    {restored && <p role="status"><a href={`/preview/${restored.publicToken}`} target="_blank" rel="noreferrer">
      Mở bản nháp đã khôi phục <ExternalLink aria-hidden="true"/>
    </a> · Hết hạn {timestamp(restored.expiresAt)}</p>}
  </details>;
}


type CleanupPreview = {
  eligible: number;
  skipped: number;
  originalBytes: number;
  hasMore: boolean;
  candidates: Array<{ id: string; expiresAt: string; originalBytes: number }>;
};

const megabytes = (bytes: number) => new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 2,
}).format(bytes / 1024 ** 2) + ' MiB';

export function StudioDraftCleanupPreview({ session }: { session: AdminSession }) {
  const [result, setResult] = useState<CleanupPreview>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function preview() {
    setBusy(true);
    setError('');
    try {
      const active = await refreshAdminSession(readAdminSession() ?? session);
      setResult(await mediaRequest<CleanupPreview>('studio-draft-cleanup-preview', {}, active.accessToken));
    } catch (reason) {
      setResult(undefined);
      setError(reason instanceof Error ? reason.message : 'Không thể kiểm tra ảnh nháp hết hạn.');
    } finally {
      setBusy(false);
    }
  }

  return <details className="admin-studio-snapshot">
    <summary>Ảnh nháp Studio hết hạn</summary>
    <p>Xem trước một lô ảnh đã hết hạn và qua thời gian chờ 3 giờ. Kiểm tra này chỉ đọc dữ liệu.</p>
    <button type="button" disabled={busy} onClick={() => void preview()}>{busy ? 'Đang kiểm tra…' : 'Xem danh sách sẽ dọn'}</button>
    {error && <p role="alert">{error}</p>}
    {result && <div aria-live="polite">
      <p>{result.eligible} ảnh hợp lệ trong lô · ảnh gốc {megabytes(result.originalBytes)}.{result.skipped > 0 ? ` Bỏ qua ${result.skipped} bản ghi cần rà soát.` : ''}{result.hasMore ? ' Còn các lô tiếp theo.' : ''}</p>
      {result.candidates.length > 0 && <ul>{result.candidates.map(row => <li key={row.id}>
        <code>{row.id}</code> · {timestamp(row.expiresAt)} · {megabytes(row.originalBytes)}
      </li>)}</ul>}
    </div>}
  </details>;
}
