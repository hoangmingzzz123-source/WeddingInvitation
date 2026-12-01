import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { startInvitationMotion } = await vite.ssrLoadModule('/src/components/demos/invitationMotion.ts');
  const { templateDesigns } = await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  class Element {
    constructor(matches = () => true) {
      this.attributes = new Map(); this.properties = new Map(); this.events = new Map();
      this.children = []; this.ownerDocument = {activeElement: null}; this.matches = matches;
      this.style = {setProperty: (key,value) => this.properties.set(key,value), removeProperty: key => this.properties.delete(key)};
    }
    setAttribute(key,value) { this.attributes.set(key,value); }
    removeAttribute(key) { this.attributes.delete(key); }
    hasAttribute(key) { return this.attributes.has(key); }
    contains(other) { return other === this || this.children.some(child => child.contains(other)); }
    addEventListener(name,fn) { this.events.set(name,fn); }
    removeEventListener(name) { this.events.delete(name); }
  }
  globalThis.HTMLElement = Element;
  const root = new Element();
  const chapter = new Element(selector => selector === 'section, footer.signature-footer');
  const heading = new Element(), photos = [new Element(),new Element(),new Element()], form = new Element();
  form.children = [new Element()];
  let availablePhotos = photos.slice(0,2);
  chapter.children = [heading,...availablePhotos,form];
  root.children = [chapter];
  chapter.querySelectorAll = selector => {
    if (selector.startsWith('.experience-heading h2')) return [heading];
    if (selector === '.experience-album__grid > button') return availablePhotos;
    if (selector.includes('.experience-rsvp__form')) return [form];
    return [];
  };
  let intersection, mutation, raf, mediaChange;
  const media = { matches: false, addEventListener: (_,fn)=>{mediaChange=fn;}, removeEventListener: ()=>{mediaChange=undefined;} };
  globalThis.window = { innerHeight: 800, matchMedia: ()=>media, requestAnimationFrame:fn=>{raf=fn;return 1;}, cancelAnimationFrame:()=>{raf=undefined;} };
  globalThis.IntersectionObserver = class {
    constructor(callback,options) { this.callback=callback;this.options=options;this.targets=new Set();intersection=this; }
    observe(el) {this.targets.add(el);}
    unobserve(el) {this.targets.delete(el);}
    disconnect() {this.targets.clear();}
    enter(el) {this.callback([{target:el,isIntersecting:true}]);}
  };
  globalThis.MutationObserver = class {
    constructor(callback) {this.callback=callback;mutation=this;}
    observe() {}
    disconnect() {this.disconnected=true;}
  };
  const cleanup = startInvitationMotion(root);
  assert.equal(intersection.targets.size,4);
  assert(!heading.hasAttribute('data-mp-reveal'),'Waiting text should never be hidden');
  intersection.enter(heading);
  assert.equal(heading.attributes.get('data-mp-reveal'),'title');
  assert(!intersection.targets.has(heading),'Observe once only');
  root.events.get('animationend')({target:heading,animationName:'mp-chapter-rise'});
  assert(!heading.hasAttribute('data-mp-reveal'));
  intersection.enter(photos[0]); intersection.enter(photos[1]);
  assert.equal(photos[0].attributes.get('data-mp-reveal'),'photo');
  assert(Number.parseInt(photos[1].properties.get('--mp-reveal-delay'))>Number.parseInt(photos[0].properties.get('--mp-reveal-delay')),'Sibling photo stagger');
  availablePhotos.push(photos[2]);chapter.children.unshift(photos[2]);
  mutation.callback([{addedNodes:[{nodeType:1}],removedNodes:[]}]);raf();
  assert(intersection.targets.has(photos[2]),'Expanded album registers additional photos');
  assert(!intersection.targets.has(heading),'Completed heading must not replay');
  intersection.enter(form);
  root.events.get('focusin')({target:form.children[0]});
  assert(!form.hasAttribute('data-mp-reveal'),'Focus reveals controls immediately');
  media.matches=true;mediaChange();
  assert(photos.every(p=>!p.hasAttribute('data-mp-reveal')) && intersection.targets.size===0,'Reduced motion clears active work');
  cleanup();
  assert(!root.events.size && !root.hasAttribute('data-mp-choreography') && mutation.disconnected);
  media.matches=false;
  const cover = new Element(), visibleName = new Element(), lowerName = new Element();
  cover.matches = selector => selector === 'section, footer.signature-footer' || selector === '.collection-cover';
  cover.children = [visibleName,lowerName];root.children = [cover];
  visibleName.getBoundingClientRect = () => ({top:150,bottom:240,width:420,height:90});
  lowerName.getBoundingClientRect = () => ({top:1000,bottom:1090,width:420,height:90});
  cover.querySelectorAll = selector => selector === '.collection-cover__copy h1 > *' ? [visibleName,lowerName] : [];
  const closeCover = startInvitationMotion(root);
  assert.equal(visibleName.attributes.get('data-mp-reveal'),'title','Above-fold opening begins immediately');
  assert(!lowerName.hasAttribute('data-mp-reveal') && intersection.targets.has(lowerName),'Below-fold cover content waits for viewport');
  closeCover();
  const fallback = globalThis.IntersectionObserver;delete globalThis.IntersectionObserver;
  startInvitationMotion(root)();
  assert(!root.hasAttribute('data-mp-choreography'),'No observer must leave all content readable');
  globalThis.IntersectionObserver=fallback;
  const css=readFileSync(new URL('../src/styles/invitation-motion.css',import.meta.url),'utf8');
  for(const design of Object.values(templateDesigns)) {
    if(design.motion!=='reveal') assert(css.includes('data-entrance="'+design.motion+'"'),'Missing motion profile '+design.motion);
  }
  for (const keyframe of ['mp-chapter-polaroid','mp-chapter-film','mp-chapter-type','mp-chapter-page']) assert(css.includes('@keyframes '+keyframe));
  assert(css.includes('prefers-reduced-motion: reduce'));
  console.log('PASS: chapter motion profiles, one-shot viewport reveal, stagger, expanded album, focus, preference and cleanup.');
} finally { await vite.close(); }
