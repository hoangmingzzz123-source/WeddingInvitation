import qrcode from 'qrcode-generator';
import { useMemo } from 'react';

function encodeQr(url: string) {
  const code = qrcode(0, 'M');
  code.addData(url, 'Byte');
  code.make();
  return code;
}

export function printableGiftQr(url: string) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(encodeQr(url).createSvgTag(8, 32));
}

export function GiftQr({ url, label = 'Mã QR gửi lời chúc' }: { url: string; label?: string }) {
  const matrix = useMemo(() => {
    const code = encodeQr(url);
    const count = code.getModuleCount();
    let path = '';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (code.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
      }
    }
    return { path, size: count + 8 };
  }, [url]);

  return <svg role="img" aria-label={label} viewBox={`0 0 ${matrix.size} ${matrix.size}`} shapeRendering="crispEdges">
    <rect width={matrix.size} height={matrix.size} fill="#fff"/>
    <path fill="#20231e" d={matrix.path}/>
  </svg>;
}
