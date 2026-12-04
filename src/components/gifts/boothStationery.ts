export type BoothSurface =
  | 'ivory' | 'linen' | 'letter' | 'pearl' | 'gold' | 'parchment' | 'brocade' | 'porcelain'
  | 'garden' | 'watercolor' | 'silk' | 'pressed' | 'film' | 'curtain' | 'spotlight'
  | 'newsprint' | 'magazine' | 'chrome' | 'cosmic' | 'blueprint'
  | 'postcard' | 'map' | 'sunset' | 'scrapbook' | 'disco' | 'thermal';

export type BoothLettering = 'modern' | 'editorial' | 'romantic' | 'formal' | 'cinema' | 'mono' | 'handwritten' | 'doodle';

type Stationery = {
  headline: string;
  subtitle: string;
  surface: BoothSurface;
  lettering: BoothLettering;
  colors?: readonly [paper: string, ink: string, shade: string];
};

function stationery(headline: string, subtitle: string, surface: BoothSurface, lettering: BoothLettering,
  colors?: Stationery['colors']): Stationery {
  return { headline, subtitle, surface, lettering, colors };
}

// Copy is part of the template artwork. The couple’s names and wedding date
// are filled in separately when guests take or upload their photos.
export const boothStationery: Readonly<Record<string, Stationery>> = {
  'vuon-olive': stationery('VƯỜN Ô LIU', 'Hẹn nhau dưới tán ô liu', 'garden', 'editorial', ['#f3f2e5', '#2f3925', '#cbd2af']),
  'lua-son': stationery('LỤA SON', 'Cùng bước qua cánh cửa ngày vui', 'brocade', 'formal', ['#6f1728', '#fff0d6', '#90354b']),
  'thu-gui-ngay-xua': stationery('THƯ GỬI NGÀY XƯA', 'Tấm ảnh nhỏ của một ngày lớn', 'scrapbook', 'handwritten', ['#f7edda', '#482b21', '#e1ba96']),
  'anh-trang-lam': stationery('ÁNH TRĂNG LAM', 'Một khung phim sau hoàng hôn', 'film', 'cinema', ['#141f32', '#f4f2fc', '#293d58']),
  'afterglow-premiere': stationery('AFTERGLOW PREMIERE', 'Một suất chiếu dành riêng cho ngày vui', 'spotlight', 'cinema', ['#213230', '#f7e9c9', '#53665a']),
  'art-deco-royal': stationery('OLIVE GARDEN', 'Một lời hẹn dưới tán ô liu', 'garden', 'editorial', ['#f2f1dd', '#34412a', '#9eab7f']),
  'art-deco-royal-basic': stationery('THE ART NOUVEAU EDIT', 'Một lời hẹn giữa những nét vòm', 'gold', 'formal', ['#f4e8d1', '#4c3447', '#c3a66b']),
  'bloom-crystal-3d': stationery('CRYSTAL BLOOM', 'Nở rộ dưới ánh pha lê', 'chrome', 'editorial', ['#f3ebfb', '#33234e', '#bba4df']),
  'bloom-crystal-3d-basic': stationery('SOFT ORBIT', 'Hai trái tim chung quỹ đạo', 'cosmic', 'modern', ['#ece8fb', '#2a2a58', '#b6a7dc']),
  'blush-floral': stationery('TIED WITH LOVE', 'Ngày vui buộc nơ hồng', 'silk', 'romantic', ['#fae3e8', '#633044', '#d68ea3']),
  'burgundy-cinema-219k': stationery('BURGUNDY CINEMA', 'Một đêm tình tự', 'curtain', 'cinema', ['#4c1729', '#fff1de', '#80394b']),
  'cherry-disco': stationery('CHERRY DISCO · SIDE A', 'Hẹn nhau trên sàn nhảy', 'disco', 'modern', ['#77233d', '#fff0da', '#c75167']),
  'cinematic-love-story': stationery('CINEMATIC LOVE STORY', 'Hai người, một cuốn phim', 'spotlight', 'editorial', ['#222c3d', '#fff0e3', '#485c74']),
  'classic-minimalist': stationery('AN INVITATION IN IVORY', 'Chỉ cần tình yêu', 'ivory', 'formal'),
  'cobalt-type-club': stationery('COBALT TYPE CLUB', 'Một lời hẹn trong sắc lam', 'blueprint', 'modern', ['#203e74', '#f5f6fb', '#486ea8']),
  'embossed-atelier': stationery('EMBOSSED ATELIER', 'Dấu ấn của hai người', 'linen', 'formal', ['#f3e9d6', '#493629', '#c3a577']),
  'garden-ballad': stationery('THE GARDEN BALLAD', 'Nở hoa vào đúng mùa yêu', 'garden', 'romantic', ['#f8f3e4', '#414c32', '#a2ae82']),
  'green-elegance': stationery('GREEN ELEGANCE', 'Một lời hẹn giữa miền xanh', 'garden', 'formal', ['#edf1d7', '#344326', '#9ab068']),
  'hoa-moc-editorial': stationery('HOA MỘC', 'Một hẹn ước dịu dàng', 'linen', 'editorial', ['#edf0e3', '#354a37', '#b4ac8b']),
  'hy-su-do-son': stationery('HỶ SỰ ĐỎ SON', 'Duyên lành trăm năm', 'brocade', 'formal', ['#851f2b', '#fff0cc', '#b8454a']),
  'letterpress-atelier': stationery('LETTERPRESS ATELIER', 'Từ nét chữ đến một đời', 'linen', 'editorial', ['#f6eedf', '#53412d', '#b9a079']),
  'little-memories': stationery('LITTLE MEMORIES', 'Một trang nhật ký của đôi mình', 'scrapbook', 'handwritten', ['#f1e2ca', '#493b2a', '#c39873']),
  'love-in-six-scenes': stationery('LOVE, IN SIX SCENES', 'Những thước phim ngày cưới', 'film', 'mono', ['#291f1d', '#ffedd1', '#654335']),
  'love-on-a-roll': stationery('LOVE RECEIPT', 'Một chiếc vé, một đời yêu', 'thermal', 'mono', ['#f7f1ff', '#35284f', '#ad9eca']),
  'lunar-promise': stationery('LUNAR PROMISE', 'Hai vì sao, một bầu trời', 'cosmic', 'romantic', ['#151f40', '#edf2ff', '#394d85']),
  'luxury-gold-cinematic': stationery('WEDDING CINEMA', 'Một đêm để nhớ', 'spotlight', 'cinema', ['#24201b', '#fff2cb', '#70572f']),
  'luxury-gold-frame': stationery('GOLD FRAME', 'Một lời hứa vàng', 'gold', 'formal', ['#f8ecd3', '#4c371f', '#caa567']),
  'minimal-elegant': stationery('THE MINIMAL EDITION', 'Những điều thật giản dị', 'ivory', 'editorial', ['#f1f0eb', '#262623', '#b7b2a3']),
  'minimal-elegant-basic': stationery('PAPER FOLD', 'Một lời mời chân thành', 'letter', 'formal', ['#f0e9de', '#4a4236', '#c6aa91']),
  'minimal-slide-clean': stationery('FRAME BY FRAME', 'Mỗi khung là một ký ức', 'blueprint', 'modern', ['#ecf2f6', '#1d3245', '#9bb8cd']),
  'modern-dark-blue': stationery('MODERN · EDITION 01', 'Một nhịp sống chung', 'blueprint', 'modern', ['#132645', '#f0f6ff', '#395e85']),
  'moonlit-chrome': stationery('MOONLIT CHROME', 'Hai người dưới ánh trăng bạc', 'chrome', 'modern', ['#192238', '#f2f5ff', '#63748e']),
  'our-place': stationery('OUR PLACE', 'Nơi câu chuyện của hai mình bắt đầu', 'map', 'romantic', ['#eef0df', '#344737', '#a4b793']),
  'paper-garden-popup': stationery('THE PAPER GARDEN', 'Một ngày nở hoa trong tim', 'pressed', 'editorial', ['#f6f0e2', '#354e42', '#abb19a']),
  'pho-hoi': stationery('PHỐ HỘI', 'Một bưu thiếp thương nhau', 'postcard', 'romantic', ['#f1dfab', '#583721', '#cc9756']),
  'pressed-flower-diary': stationery('PRESSED FLOWER DIARY', 'Ép một nhành hoa, giữ một ngày vui', 'pressed', 'romantic', ['#f4e9f0', '#4d3852', '#b7a1b4']),
  'ribbon-reverie': stationery('RIBBON REVERIE', 'Một lời hẹn buộc cùng dải lụa', 'silk', 'romantic', ['#faf1e6', '#623b50', '#c69bab']),
  'riviera-blue': stationery('RIVIERA LOVE PASSPORT', 'Một ngày đầy gió biển', 'porcelain', 'formal', ['#e7f5f4', '#15455c', '#8ebec6']),
  'romantic-watercolor': stationery('A WATERCOLOR LOVE LETTER', 'Mềm mại như một nét cọ', 'watercolor', 'romantic', ['#fceee9', '#60364b', '#dbabc5']),
  'rose-storybook-219k': stationery('ROSE STORYBOOK', 'Chương đầu tiên viết bằng hoa', 'pressed', 'romantic', ['#f8e7e9', '#713442', '#cb8b9a']),
  'sealed-with-love': stationery('SEALED WITH LOVE', 'Một phong thư gửi riêng bạn', 'letter', 'romantic', ['#f3e4d7', '#603a2e', '#c68f72']),
  'sen-ngoc': stationery('SEN NGỌC', 'Sen nở duyên lành', 'porcelain', 'formal', ['#edf3e8', '#23493d', '#a3bea5']),
  'silk-noir-editorial': stationery('THE WEDDING ISSUE', 'Chuyên đề ngày mình nên đôi', 'magazine', 'editorial', ['#252324', '#f3eee5', '#655b56']),
  'soft-fade-floral': stationery('SOFT FADE FLORAL', 'Một khởi đầu trong sắc sương mai', 'watercolor', 'romantic', ['#edf4f2', '#2b4b4a', '#a2c3ba']),
  'song-hy-contemporary': stationery('SONG HỶ ĐƯƠNG ĐẠI', 'Giữ nét xưa, kể tình mới', 'parchment', 'modern', ['#f8ebd4', '#742631', '#c78366']),
  'summer-postcard': stationery('SUMMER BOARDING PASS', 'Chuyến đi mang tên hạnh phúc', 'postcard', 'mono', ['#fff0d4', '#643b2a', '#d9a668']),
  'the-love-gazette': stationery('THE LOVE GAZETTE', 'Bản tin đặc biệt của hai chúng mình', 'newsprint', 'editorial', ['#f3ead9', '#2a241f', '#b3a188']),
  'the-love-trail': stationery('THE LOVE TRAIL', 'Từ điểm hẹn đầu đến ngày cưới', 'map', 'formal', ['#f5ead7', '#483d31', '#b59a76']),
  'the-wedding-journal': stationery('THE WEDDING JOURNAL', 'Số đặc biệt · Ngày mình về chung nhà', 'magazine', 'editorial', ['#f4ead5', '#292720', '#baab8b']),
  'tropical-sunset': stationery('TROPICAL SUNSET', 'Một hoàng hôn riêng của hai ta', 'sunset', 'romantic', ['#ffebd5', '#633444', '#eba681']),
  'tui-minh-cuoi-roi': stationery('TỤI MÌNH CƯỚI RỒI!', 'Chụp một tấm, giữ một ngày vui!', 'scrapbook', 'modern', ['#fff2d7', '#512d35', '#e9c66f']),
  'vellum-pearl': stationery('VELLUM & PEARL', 'Từng lớp giấy, từng điều thương', 'pearl', 'romantic', ['#f8f3e8', '#404338', '#c6cbbc']),
  'velvet-nocturne': stationery('VELVET NOCTURNE', 'Một lời hẹn cất trong nhung', 'curtain', 'formal', ['#321928', '#fff0d4', '#79445c']),
  'verdant-veil': stationery('VERDANT VEIL', 'Một lời hẹn qua những mùa xanh', 'garden', 'romantic', ['#15372e', '#fff6de', '#55775c']),
  'vietnamese-silk-brocade': stationery('GẤM LỤA · HỶ SỰ', 'Hai nhà sum họp, một nhà thêm vui', 'brocade', 'formal', ['#651c28', '#fff1d5', '#ad454b']),
  'vietnamese-traditional': stationery('THIỆP HỒNG', 'Lời kính mời của hai gia đình', 'brocade', 'formal', ['#6c1422', '#ffe9be', '#934030']),
  'vietnamese-traditional-219k': stationery('NÉT VIỆT · LAM SỨ', 'Từng nét gốm, từng lời thương', 'porcelain', 'formal', ['#fbf3de', '#174d6b', '#8bb3c7']),
  'vintage-film': stationery('VINTAGE FILM · 35 MM', 'Chúng mình dưới ánh phim cũ', 'film', 'mono', ['#fff4df', '#38271f', '#bda181']),
  'vintage-grain': stationery('SEPIA · INSTANT MEMORY', 'Đủ bình dị để nhớ thật lâu', 'scrapbook', 'mono', ['#e8d5b7', '#49372d', '#b79472']),
};
