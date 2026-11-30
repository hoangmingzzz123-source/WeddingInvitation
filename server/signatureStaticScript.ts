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
    let selected = 0, opener, timer;
    const modal = document.createElement('dialog');
    modal.className = 'experience-static-lightbox';
    const top = document.createElement('div');
    const count = document.createElement('p');
    const img = document.createElement('img');
    const previous = document.createElement('button');
    const next = document.createElement('button');
    const close = document.createElement('button');
    const slideshow = root.querySelector('[data-export-slideshow]');
    const play = document.createElement('button');
    play.type='button';play.textContent='▶';play.setAttribute('aria-label','Phát trình chiếu');
    previous.textContent = '‹'; previous.setAttribute('aria-label','Ảnh trước');
    next.textContent = '›'; next.setAttribute('aria-label','Ảnh tiếp theo');
    close.textContent = '×'; close.setAttribute('aria-label','Đóng ảnh');
    top.append(count);if(slideshow&&photos.length>1&&!reduced)top.append(play);top.append(close);modal.append(top,img,previous,next);document.body.append(modal);
    function show(index) { selected=(index+photos.length)%photos.length;img.src=photos[selected].src;img.alt=photos[selected].alt;count.textContent=(selected+1)+' / '+photos.length; }
    const pause=()=>{clearInterval(timer);timer=undefined;play.textContent='▶';play.setAttribute('aria-label','Phát trình chiếu');};
    const start=()=>{pause();if(reduced||photos.length<2)return;timer=setInterval(()=>show(selected+1),3500);play.textContent='❚❚';play.setAttribute('aria-label','Tạm dừng trình chiếu');};
    play.addEventListener('click',()=>timer?pause():start());
    slideshow?.addEventListener('click',event=>{opener=event.currentTarget;show(0);modal.showModal();start();});
    photos.forEach((image,index)=>image.closest('button').addEventListener('click',event=>{opener=event.currentTarget;show(index);modal.showModal();}));
    previous.addEventListener('click',()=>show(selected-1));next.addEventListener('click',()=>show(selected+1));close.addEventListener('click',()=>modal.close());
    modal.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')show(selected-1);if(event.key==='ArrowRight')show(selected+1);});
    modal.addEventListener('close',()=>{pause();opener?.focus()});modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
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
  const staticNotice=(form,text)=>{
    let notice=form.querySelector('[data-static-notice]');
    if(!notice){notice=document.createElement('p');notice.dataset.staticNotice='true';notice.className='experience-success';notice.setAttribute('role','status');form.append(notice);}
    notice.textContent=text;
  };
  const wishes=root.querySelector('.experience-wishes__composer form');
  if(wishes){
    wishes.querySelectorAll('[data-wish-idea]').forEach(button=>button.addEventListener('click',()=>{wishes.querySelector('textarea').value=button.dataset.wishIdea;}));
    wishes.addEventListener('submit',event=>{event.preventDefault();staticNotice(wishes,'Thiệp tĩnh chưa kết nối sổ lưu bút trực tuyến.');});
  }
  root.querySelectorAll('[data-copy-account]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.copyAccount);button.textContent='Đã sao chép';}catch{button.textContent='Hãy sao chép số tài khoản từ thông tin bên trên';}}));
  const film = root.querySelector('[data-export-video]');
  if(film)film.addEventListener('click',()=>{
    if(film.dataset.exportVideo)window.open(film.dataset.exportVideo,'_blank','noopener,noreferrer');
  });
})();
`;
