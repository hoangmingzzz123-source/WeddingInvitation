import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
const files = [
  ...walk('src/components/demos'),
  ...walk('src/Demo'),
  'src/utils/imageConstants.ts',
  'src/data/vietnamWeddingPhotos.ts',
  'src/components/InvitationCreator.tsx',
  'src/components/figma/ImageWithFallback.tsx',
];
// File existence alone cannot detect an unhydrated Git LFS checkout.
const mediaFiles = [...walk('public'), ...walk('src/asset')]
  .filter(path => /\.(webp|png|jpe?g|ttf|woff2|mp3|mp4)$/i.test(path));
for (const file of mediaFiles) {
  const data = readFileSync(file);
  assert(!data.subarray(0, 64).toString().startsWith('version https://git-lfs.github.com/spec/v1'),
    `Unhydrated Git LFS asset: ${file}. Run git lfs install && git lfs pull before building.`);
  assert(data.length > 0, `Empty media file: ${file}`);
  if (file.endsWith('.mp4')) {
    assert(data.length > 1024 && data.subarray(4, 8).toString() === 'ftyp', `Invalid MP4: ${file}`);
  }
  if (file.endsWith('.webp')) {
    assert(data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP',
      `Invalid WebP: ${file}`);
  }
}
console.log(`Verified ${mediaFiles.length} hydrated media assets.`);

let references = 0;
for (const path of files.filter(p => /\.(tsx?|css)$/.test(p))) {
  const text = readFileSync(path, 'utf8');
  assert(!/https?:\/\/images\.unsplash\.com/.test(text), `Remote Unsplash photo in ${path}`);
  for (const [src] of text.matchAll(/\/images\/vietnam\/[\w-]+\.webp/g)) {
    assert(existsSync(`public${src}`), `Missing ${src} in ${path}`); references++;
  }
}
const router = readFileSync('src/Router.tsx','utf8');
const catalogue = readFileSync('src/data/templates.ts','utf8');
const photoManifest = JSON.parse(readFileSync('public/images/vietnam/sources.json', 'utf8'));
assert.equal(Object.keys(photoManifest.themes).length, 8, 'Expected 8 Vietnamese wedding photo themes');
assert(photoManifest.photos.length >= 40, 'Expected at least 40 Vietnamese wedding photographs');
for (const photo of photoManifest.photos) {
  const path = `public/images/vietnam/${photo.file}`;
  assert(existsSync(path), `Missing manifest photo ${path}`);
  assert(statSync(path).size > 0, `Empty manifest photo ${path}`);
}

for (const id of ['sen-ngoc','hy-su-do-son','pho-hoi']) {
  assert(catalogue.includes(`route: '/demo/${id}'`) && router.includes('...demoRoutes'), `Missing route ${id}`);
  assert(catalogue.includes(`id: '${id}'`), `Missing catalogue entry ${id}`);
}

const editions = readFileSync('src/data/studioEditions.ts', 'utf8');
const editionIds = [...editions.matchAll(/^  '([a-z-]+)': \{/gm)].map(([, id]) => id);
assert.equal(editionIds.length, 4);
const internalTemplateIds = [...catalogue.matchAll(/route: '\/demo\/([^']+)'/g)]
  .map(([, id]) => id).concat(editionIds);
for (const id of editionIds) for (const suffix of ['-details', '-venue']) {
  assert(existsSync(`public/images/studio-editions/${id}${suffix}.webp`), `Missing album photo for ${id}`);
}
const designs = readFileSync('src/data/templateDesigns.ts', 'utf8');
const responsive = readFileSync('src/data/responsiveWeddingImages.ts','utf8');
for (const [src] of responsive.matchAll(/\/images\/mobile\/[\w-]+\.webp/g)) assert(existsSync(`public${src}`), `Missing responsive image ${src}`);
const profiles = [...designs.matchAll(/^\s*'([^']+)': design\('([^']+)'/gm)];
assert.equal(profiles.length, internalTemplateIds.length, 'Every template needs a design profile');
assert.equal(new Set(profiles.map(([, , layout]) => layout)).size, profiles.length, 'Cover layouts must be distinct');
const covers = [...designs.matchAll(/cover:'([^']+)'/g)].map(([, image]) => image);
assert.equal(covers.length, profiles.length, 'Every concept needs its own cover photograph');
assert.equal(new Set(covers).size, profiles.length, 'Cover photographs must be distinct');
const recommendedRanks = [...designs.matchAll(/recommendRank:(\d+)/g)].map(([, rank]) => Number(rank));
assert.equal(recommendedRanks.length, new Set(recommendedRanks).size, 'Recommend ranks must be unique');
assert.equal(recommendedRanks.filter(rank => rank <= 9).length, 9, 'Expected nine ranked homepage picks');
for (const image of covers) assert(existsSync(`public${image}`), `Missing design cover ${image}`);
const profileIds = new Set(profiles.map(([, id]) => id));
const previewHashes = new Set();
for (const id of internalTemplateIds) {
  assert(profileIds.has(id), `Missing design profile ${id}`);
  const path = `public/images/collection/${id}.webp`;
  assert(existsSync(path), `Missing actual cover preview ${path}`);
  const hash = createHash('sha256').update(readFileSync(path)).digest('hex');
  assert(!previewHashes.has(hash), `Duplicate cover preview for ${id}`);
  previewHashes.add(hash);
}

for (const story of ['ao-dai', 'coast', 'city', 'atelier']) {
  for (const index of ['00', '01', '02', '03']) {
    const path = `public/images/vietnam-modern/${story}-${index}.webp`;
    assert(existsSync(path) && statSync(path).size > 0, `Missing catalogue preview ${path}`);
  }
}
for (const width of [480, 800]) {
  const path = `public/images/templates/ha-phuong-hoang-minh-2026-${width}.webp`;
  assert(existsSync(path) && statSync(path).size > 0, `Missing real wedding preview ${path}`);
}

for (const file of readdirSync('src/asset/signature-v6').filter(file=>file.endsWith('.png'))) {
  const id=file.slice(0,-4);
  assert(existsSync('public/images/releases/signature-v6/'+id+'.webp'),'Missing optimized V6 art '+id);
  assert(existsSync('public/images/releases/signature-v6/thumb-'+id+'.webp'),'Missing optimized V6 thumbnail '+id);
}

console.log(`Verified ${references} direct references, ${photoManifest.photos.length} themed photos, and catalogue previews for ${internalTemplateIds.length} demo routes.`);
