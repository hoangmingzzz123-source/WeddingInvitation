// Static invitations have no React hydration. Interaction is progressive,
// local only; live RSVP and wishes still require the hosted backend.
export const signatureStaticScript = String.raw`
(() => {
  const root = document.querySelector('.collection-design');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) { event.preventDefault(); target.scrollIntoView({behavior: reduced ? 'instant' : 'smooth'}); }
  }));
  const photos = [...root.querySelectorAll('.experience-album__grid button img')];
  if (photos.length) {
    let selected = 0, opener;
    const modal = document.createElement('dialog');
    modal.className = 'experience-static-lightbox';
    const top = document.createElement('div');
    const count = document.createElement('p');
    const img = document.createElement('img');
    const previous = document.createElement('button');
    const next = document.createElement('button');
    const close = document.createElement('button');
    previous.textContent = '‹'; previous.setAttribute('aria-label','Ảnh trước');
    next.textContent = '›'; next.setAttribute('aria-label','Ảnh tiếp theo');
    close.textContent = '×'; close.setAttribute('aria-label','Đóng ảnh');
    top.append(count,close); modal.append(top,img,previous,next);document.body.append(modal);
    function show(index) { selected=(index+photos.length)%photos.length;img.src=photos[selected].src;img.alt=photos[selected].alt;count.textContent=(selected+1)+' / '+photos.length; }
    photos.forEach((image,index)=>image.closest('button').addEventListener('click',event=>{opener=event.currentTarget;show(index);modal.showModal();}));
    previous.addEventListener('click',()=>show(selected-1));next.addEventListener('click',()=>show(selected+1));close.addEventListener('click',()=>modal.close());
    modal.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')show(selected-1);if(event.key==='ArrowRight')show(selected+1);});
    modal.addEventListener('close',()=>opener?.focus());modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
  }
  const rsvp=root.querySelector('.experience-rsvp__form');
  if (rsvp) {
    const guests=rsvp.querySelector('.experience-rsvp__guests'), value=rsvp.querySelector('input[name=guests]'), output=guests?.querySelector('output');
    const refresh=()=>{
      const yes=rsvp.querySelector('input[name=attending]:checked')?.value==='yes';
      rsvp.querySelectorAll('input[name=attending]').forEach(radio=>radio.closest('label').classList.toggle('is-selected',radio.checked));
      [guests,rsvp.querySelector('select[name=transport]')?.closest('label'),rsvp.querySelector('select[name=meal]')?.closest('label')].filter(Boolean).forEach(el=>el.hidden=!yes);
      if(value&&output){output.textContent=value.value;guests.querySelector('[data-step="-1"]').disabled=Number(value.value)<=1;guests.querySelector('[data-step="1"]').disabled=Number(value.value)>=4;}
    };
    rsvp.addEventListener('change',refresh);
    guests?.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{value.value=String(Math.max(1,Math.min(4,Number(value.value)+Number(button.dataset.step))));refresh()}));
    refresh();
    rsvp.addEventListener('submit',event=>{event.preventDefault();const notice=document.createElement('p');notice.className='experience-success';notice.setAttribute('role','status');notice.textContent='Đây là bản thiệp tĩnh. Hồi đáp chưa được gửi đến cô dâu chú rể.';rsvp.append(notice);});
  }
  const wishes=root.querySelector('.experience-wishes__composer form');
  if(wishes){
    wishes.querySelectorAll('[data-wish-idea]').forEach(button=>button.addEventListener('click',()=>{wishes.querySelector('textarea').value=button.dataset.wishIdea;}));
    wishes.addEventListener('submit',event=>{event.preventDefault();const notice=document.createElement('p');notice.className='experience-success';notice.setAttribute('role','status');notice.textContent='Thiệp tĩnh chưa kết nối sổ lưu bút trực tuyến.';wishes.append(notice);});
  }
  root.querySelectorAll('[data-copy-account]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copyAccount);button.textContent='Đã sao chép';}catch{button.textContent='Hãy sao chép số tài khoản từ thông tin bên trên';}}));
  const film = root.querySelector('[data-export-video]');
  if(film)film.addEventListener('click',()=>{
    const link=film.dataset.exportVideo,screen=film.closest('.experience-film__screen');
    if(link!=='reel') { window.open(link,'_blank','noopener,noreferrer'); return; }
    if(!photos.length) return;
    const img=screen.querySelector('img');let i=0,timer;
    film.hidden=true;
    const control=document.createElement('button');control.type='button';control.className='experience-film__close';control.textContent='×';control.setAttribute('aria-label','Đóng trình chiếu');screen.append(control);
    const advance=()=>{img.src=photos[i].src;i=(i+1)%photos.length;};
    advance();if(!reduced)timer=setInterval(advance,3500);else control.addEventListener('dblclick',advance);
    control.addEventListener('click',()=>{clearInterval(timer);control.remove();film.hidden=false;});
  });
})();
`;
