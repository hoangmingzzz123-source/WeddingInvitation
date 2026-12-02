// Offline integration regression: all network requests are mocked. No real
// customer, Supabase record, or published RSVP is read or modified.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createServer } from 'vite';

const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
const originalFetch=globalThis.fetch;
const originalUrl=process.env.SUPABASE_URL,originalKey=process.env.SUPABASE_SECRET_KEY,originalAbuse=process.env.UPLOAD_ABUSE_SECRET,originalPublicKey=process.env.SUPABASE_PUBLISHABLE_KEY;
try {
  const {default:handler}=await vite.ssrLoadModule('/api/customer-media.ts');
  const {guestRsvpId,findInvitationGuest}=await vite.ssrLoadModule('/server/invitationGuests.ts');
  const {cleanupStudioDraftImages}=await vite.ssrLoadModule('/server/studioDraftCleanup.ts');
  const {selectedPhotos}=await vite.ssrLoadModule('/server/customerMedia.ts');
  const {parseGuestRows}=await vite.ssrLoadModule('/src/utils/guestImport.ts');
  const {saveWeddingDate}=await vite.ssrLoadModule('/src/components/demos/WeddingGuestDetails.tsx');
  const {normalizeMarketingSource}=await vite.ssrLoadModule('/src/utils/marketingSource.ts');
  process.env.SUPABASE_URL='https://supabase-test.invalid';
  process.env.SUPABASE_SECRET_KEY='test-only';
  process.env.SUPABASE_PUBLISHABLE_KEY='test-public-only';
  process.env.UPLOAD_ABUSE_SECRET='test-owner-only';
  const guestId='a0000000-0000-4000-8000-000000000001';
  const secondGuest='a0000000-0000-4000-8000-000000000002';
  const demoId='b0000000-0000-4000-8000-000000000001';
  const customerId='c0000000-0000-4000-8000-000000000001';
  const token='a'.repeat(64);
  const shareToken='d0000000-0000-4000-8000-000000000001';
  let currentShareToken=shareToken;
  let competingShareToken;
  let shareWrites=0;
  const ownerProof=createHmac('sha256','test-owner-only').update('tracking-owner-v1:'+shareToken).digest('hex');
  let data={brideName:'Test bride',groomName:'Test groom',weddingDate:'2027-03-20',weddingTime:'18:00',venue:'Test venue',address:'Test address',
    studio:{packageTier:'199k',guests:[{id:guestId,name:'Khách kiểm thử',greeting:'formal',side:'bride'},{id:secondGuest,name:'Không công khai',greeting:'friendly'}],
      familyNote:'Gia đình kiểm thử',guestGuide:'Thông tin thử nghiệm'}};
  const writes=[];
  let customerStatus='confirmed';
  let publicationPin={};
  let draftTemplate='sealed-with-love';
  let updatedAt='2026-11-30T00:00:00.000Z';
  let simulateConcurrentWrite=false;
  let expired=false;
  const photoRows=Array.from({length:30},(_,i)=>({id:'photo-'+i,customer_id:customerId,web_storage_path:'web/'+i+'.webp'}));
  const restoredId='b0000000-0000-4000-8000-000000000099';
  const requestId='d0000000-0000-4000-8000-000000000099';
  const assetId='e0000000-0000-4000-8000-000000000099';
  const draftId='f0000000-0000-4000-8000-000000000099';
  const draftPhoto={id:draftId,original_path:draftId+'/original.jpg',web_path:draftId+'/preview.webp',original_size:12345,expires_at:'2026-11-01T00:00:00Z'};
  let snapshot=null;
  let cleanupError=false;
  let cleanupOps=[];
  let photoQuery;
  globalThis.fetch=async (input,init={})=>{
    const url=new URL(String(input));
    assert.equal(url.origin,'https://supabase-test.invalid','Unexpected network request during test');
    const path=url.pathname.split('/').at(-1);
    if(path==='studio_approval_snapshots')return Response.json(url.searchParams.get('customer_id')==='eq.'+customerId&&snapshot?[snapshot]:[]);
    if(path==='capture_current_studio_snapshot'){
      const params=JSON.parse(init.body);
      assert.deepEqual(params,{p_demo:demoId,p_customer:customerId});
      snapshot??={captured_at:'2026-12-02T00:00:00Z',capture_source:'current',payload:{private:true}};
      return new Response(null,{status:200});
    }
    if(path==='restore_studio_snapshot'){
      assert.deepEqual(JSON.parse(init.body),{p_demo:demoId,p_customer:customerId,p_request:requestId});
      return Response.json(restoredId);
    }
    if(path==='studio_draft_images'){
      assert(url.searchParams.get('expires_at')?.startsWith('lte.'));
      if(init.method==='DELETE'){
        cleanupOps.push('row');
        assert.equal(url.searchParams.get('id'),'in.('+draftId+')');
        return Response.json([{id:draftId}]);
      }
      return Response.json([draftPhoto,{...draftPhoto,id:restoredId}, {...draftPhoto,id:assetId,expires_at:'2028-01-01T00:00:00Z'}]);
    }
    if(path==='studio-draft-images'){
      cleanupOps.push('storage');
      assert.deepEqual(JSON.parse(init.body).prefixes,[draftPhoto.original_path,draftPhoto.web_path]);
      return cleanupError?new Response(null,{status:500}):Response.json([]);
    }
    if(path==='is_admin')return Response.json(init.headers.Authorization==='Bearer mock-admin');
    if(path==='published_invitations')return Response.json(url.searchParams.has('customer_id')&&url.searchParams.get('customer_id')!=='eq.'+customerId?[]:[{slug:'test-wedding',customer_id:customerId,demo_id:demoId,expires_at:expired?'2020-01-01T00:00:00Z':null,...publicationPin}]);
    if(path==='invitation_demos'){
      if(url.searchParams.get('id')==='eq.'+restoredId)return Response.json([{id:restoredId,public_token:'a'.repeat(48),expires_at:'2026-12-09T00:00:00Z'}]);
      if(url.searchParams.has('customer_id')&&url.searchParams.get('customer_id')!=='eq.'+customerId)return Response.json([]);
      if(init.method==='PATCH'){
        if(simulateConcurrentWrite||url.searchParams.get('updated_at')!=='eq.'+updatedAt)return Response.json([]);
        data=JSON.parse(init.body).payload;
        updatedAt=new Date(Date.parse(updatedAt)+1000).toISOString();
        return Response.json([{updated_at:updatedAt}]);
      }
      return Response.json([{id:demoId,template_id:draftTemplate,payload:data,updated_at:updatedAt}]);
    }
    if(path==='customers')return Response.json([{status:customerStatus,request_code:'REQ-TEST',photo_sync_status:'ready',updated_at:'2026-11-30T00:00:00Z'}]);
    if(path==='invitation_wishes')return Response.json([]);
    if(path==='invitation_rsvp_shares') {
      const tokenFilter=url.searchParams.get('token');
      if(init.method==='POST') {
        assert(init.headers.Prefer.includes('ignore-duplicates'));
        shareWrites++;
        currentShareToken ||= competingShareToken || JSON.parse(init.body).token;
        competingShareToken=undefined;
        return new Response(null,{status:201});
      }
      if(init.method==='PATCH') {
        if(tokenFilter!=='eq.'+currentShareToken) return Response.json([]);
        shareWrites++;
        currentShareToken=JSON.parse(init.body).token;
        return Response.json([{token:currentShareToken}]);
      }
      return Response.json(currentShareToken&&(!tokenFilter||tokenFilter==='eq.'+currentShareToken)?[{demo_id:demoId,token:currentShareToken}]:[]);
    }
    if(path==='invitation_rsvps'&&(!init.method||init.method==='GET'))return Response.json(writes.length?[writes.at(-1).body]:[]);
    if(path==='photo_upload_sessions')return Response.json([{customer_id:customerId,completed_at:'2026-11-30T00:00:00Z',expires_at:'2026-12-01T00:00:00Z'}]);
    if(path==='customer_photos'){
      if(url.searchParams.has('id')){
        photoQuery=url.searchParams;
        return Response.json([{web_storage_path:'selected.webp'}]);
      }
      return Response.json(photoRows);
    }
    if(path==='selected.webp')return new Response('selected image');
    if(path==='invitation_rsvps'&&init.method==='POST'){writes.push({url,headers:init.headers,body:JSON.parse(init.body)});return new Response(null,{status:201});}
    throw new Error('Unexpected mock path '+path);
  };
  const post=(action,body,auth)=>handler.fetch(new Request('https://test.invalid/api/customer-media?action='+action,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body)}));
  const dry=await cleanupStudioDraftImages(true,Date.parse('2026-12-02T00:00:00Z'));
  assert.deepEqual(dry.candidates,[{id:draftId,expiresAt:draftPhoto.expires_at,originalBytes:12345}]);
  assert.equal(dry.skipped,2);assert.deepEqual(cleanupOps,[]);
  cleanupError=true;
  await assert.rejects(cleanupStudioDraftImages(false,Date.parse('2026-12-02T00:00:00Z')));
  assert.deepEqual(cleanupOps,['storage']);
  cleanupError=false;cleanupOps=[];
  assert.equal((await cleanupStudioDraftImages(false,Date.parse('2026-12-02T00:00:00Z'))).removed,1);
  assert.deepEqual(cleanupOps,['storage','row']);
  const invalidWorker=await handler.fetch(new Request('https://test.invalid/api/customer-media?action=studio-draft-cleanup'));
  assert.equal(invalidWorker.status,401);

  assert.equal((await post('studio-draft-cleanup-preview',{})).status,401);
  assert.equal((await (await post('studio-draft-cleanup-preview',{},'mock-admin')).json()).dryRun,true);
  assert.deepEqual(cleanupOps,['storage','row']);
  const snapshotScope={customerId,demoId};
  assert.equal((await post('studio-snapshot-state',snapshotScope)).status,401);
  assert.equal((await post('studio-snapshot-state',snapshotScope,'someone')).status,403);
  assert.equal((await (await post('studio-snapshot-state',snapshotScope,'mock-admin')).json()).snapshot,null);
  const captured=await (await post('studio-snapshot-capture',snapshotScope,'mock-admin')).json();
  assert.deepEqual(captured,{snapshot:{capturedAt:'2026-12-02T00:00:00Z',source:'current'}});
  assert.equal((await post('studio-snapshot-restore',{...snapshotScope,customerId:restoredId,requestId},'mock-admin')).status,404);
  assert.equal((await (await post('studio-snapshot-restore',{...snapshotScope,requestId},'mock-admin')).json()).demoId,restoredId);

  const photo=(id)=>handler.fetch(new Request('https://test.invalid/api/customer-media?action=invitation-photo&slug=test-wedding&photoId='+id));
  data.photos=[{photoId:assetId,role:'cover',order:0}];
  assert.equal((await photo(restoredId)).status,404);
  assert.equal(photoQuery,undefined);
  assert.equal(await (await photo(assetId)).text(),'selected image');
  assert.equal(photoQuery.get('customer_id'),'eq.'+customerId);
  assert.equal(photoQuery.get('select'),'web_storage_path');
  delete data.photos;

  const common=await post('invitation',{slug:'test-wedding'});
  assert.equal(common.status,200);
  const commonJson=await common.json();
  assert.equal(commonJson.presentationVersion,'signature-v1','Pre-migration links must stay V1');
  assert.equal(commonJson.templateId,'sealed-with-love');
  publicationPin={presentation_version:'signature-v2',presentation_template_id:'little-big-day',presentation_custom_template_id:null};
  draftTemplate='garden-ballad';
  const pinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(pinned.presentationVersion,'signature-v2');
  assert.equal(pinned.templateId,'little-big-day','Changing the draft template must not change a pinned link');
  assert.equal(pinned.payload.brideName,data.brideName);
  publicationPin={presentation_version:'signature-v3',presentation_template_id:'little-big-day',presentation_custom_template_id:null};
  const v3Pinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(v3Pinned.presentationVersion,'signature-v3');assert.equal(v3Pinned.templateId,'little-big-day');
  publicationPin={presentation_version:'signature-v4',presentation_template_id:'little-big-day',presentation_custom_template_id:null};
  const v4Pinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(v4Pinned.presentationVersion,'signature-v4');assert.equal(v4Pinned.templateId,'little-big-day');
  publicationPin={presentation_version:'signature-v5',presentation_template_id:'little-big-day',presentation_custom_template_id:null};
  const v5Pinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(v5Pinned.presentationVersion,'signature-v5');assert.equal(v5Pinned.templateId,'little-big-day');
  publicationPin={presentation_version:'signature-v6',presentation_template_id:'vellum-pearl',presentation_custom_template_id:null};
  const v6Pinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(v6Pinned.presentationVersion,'signature-v6');assert.equal(v6Pinned.templateId,'vellum-pearl');
  publicationPin={presentation_version:'signature-v1',presentation_template_id:'sealed-with-love',presentation_custom_template_id:null};
  const oldPinned=await (await post('invitation',{slug:'test-wedding'})).json();
  assert.equal(oldPinned.presentationVersion,'signature-v1');
  assert.equal(oldPinned.templateId,'sealed-with-love');
  publicationPin={};draftTemplate='sealed-with-love';
  assert(!JSON.stringify(commonJson).includes('Không công khai'));
  assert(!('guests' in commonJson.payload.studio));
  const invited=await post('invitation',{slug:'test-wedding',guestId});
  assert.equal(invited.status,200);
  const personalized=await invited.json();
  assert.equal(personalized.guest.name,'Khách kiểm thử');
  assert.equal(personalized.guest.side,'bride');
  assert(!JSON.stringify(personalized).includes(secondGuest));
  assert.equal((await post('invitation',{slug:'test-wedding',guestId:'invalid'})).status,404);
  assert.equal(findInvitationGuest({packageTier:'109k',guests:data.studio.guests},guestId),undefined);
  const response={slug:'test-wedding',guestId,name:'not the guest',attending:'yes',guestCount:2,side:'groom'};
  assert.equal((await post('submit-invitation-rsvp',response)).status,200);
  assert.equal((await post('submit-invitation-rsvp',{...response,attending:'no',guestCount:0})).status,200);
  assert.equal(writes[0].body.id,writes[1].body.id);
  assert.equal(writes[0].body.id,guestRsvpId(demoId,guestId));
  assert.equal(writes[0].body.guest_name,'Khách kiểm thử');
  assert.equal(writes[0].body.side,'bride');
  assert.equal(writes[1].body.attending,'no');
  assert(writes[0].url.searchParams.get('on_conflict')==='id');
  assert.notEqual(guestRsvpId(demoId,guestId),guestRsvpId(demoId,secondGuest));
  assert.equal((await post('submit-invitation-rsvp',{...response,guestId:'invalid'})).status,404);
  assert.equal(writes.length,2);
  const normalTracking=await handler.fetch(new Request('https://test.invalid/api/customer-media?action=invitation-tracking-share&token='+shareToken));
  assert.equal(normalTracking.status,200);assert(!('guestManager' in await normalTracking.json()));
  assert.equal((await post('invitation-owner-dashboard',{token:shareToken,ownerProof:'wrong'})).status,403);
  const owner=await post('invitation-owner-dashboard',{token:shareToken,ownerProof});
  assert.equal(owner.status,200);
  const manager=await owner.json();
  assert.equal(manager.guestManager.guests.length,2);
  assert.equal(manager.guestManager.guests[0].attending,'no');
  assert.equal(manager.guestManager.guests[1].attending,undefined);
  const trackingBody={demoId};
  const getLink=()=>post('get-invitation-tracking-share',trackingBody,'mock-admin');
  const createLink=()=>post('create-invitation-tracking-share',trackingBody,'mock-admin');
  assert.equal((await post('get-invitation-tracking-share',trackingBody)).status,401);
  assert.equal((await post('get-invitation-tracking-share',trackingBody,'not-admin')).status,403);
  assert.deepEqual(await (await getLink()).json(),{token:shareToken,ownerProof});
  assert.deepEqual(await (await createLink()).json(),{token:shareToken,ownerProof});
  assert.deepEqual(await (await post('create-invitation-rsvp-share',trackingBody,'mock-admin')).json(),{token:shareToken});
  assert.equal(shareWrites,0,'Reading or creating again must never rotate an issued token');
  currentShareToken=null;
  assert.deepEqual(await (await getLink()).json(),{token:null,ownerProof:null});
  competingShareToken='ddaaaaaa-0000-4000-8000-000000000000';
  const created=await (await createLink()).json();
  assert.equal(created.token,'ddaaaaaa-0000-4000-8000-000000000000','A concurrent creation wins without being overwritten');
  assert.equal((await (await getLink()).json()).token,created.token);
  assert.equal((await post('rotate-invitation-tracking-share',{demoId,expectedToken:shareToken},'mock-admin')).status,409);
  assert.equal(shareWrites,1);
  const rotate=await post('rotate-invitation-tracking-share',{demoId,expectedToken:created.token},'mock-admin');
  assert.equal(rotate.status,200);
  const rotated=await rotate.json();
  assert.notEqual(rotated.token,created.token);
  assert.equal((await (await getLink()).json()).ownerProof,rotated.ownerProof);
  assert.equal((await post('invitation-owner-dashboard',created)).status,404);
  currentShareToken=shareToken;
  // Admin manages the private roster independently of the delivered design.
  const scope={demoId,customerId};
  const readRoster=()=>post('invitation-guests-admin',scope,'mock-admin');
  const saveRoster=(guests,expectedUpdatedAt=updatedAt)=>post('save-invitation-guests-admin',{...scope,guests,expectedUpdatedAt},'mock-admin');
  assert.equal((await post('invitation-guests-admin',scope)).status,401);
  assert.equal((await post('save-invitation-guests-admin',{...scope,guests:[]},'not-admin')).status,403);
  assert.equal((await post('invitation-guests-admin',{...scope,customerId:secondGuest},'mock-admin')).status,404);
  const initialRoster=await (await readRoster()).json();
  assert.equal(initialRoster.guests[0].attending,'no');
  assert.equal(initialRoster.guests.length,2);
  const originalPayload=structuredClone(data);
  const initialGuests=structuredClone(data.studio.guests);
  const newDraft={name:'Khách kiểm thử',greeting:'friendly',side:'groom',group:'Đồng nghiệp'};
  const saved=await saveRoster([{...initialGuests[0],name:'Tên đã sửa'},initialGuests[1],newDraft]);
  assert.equal(saved.status,200);
  const savedRoster=await saved.json();
  assert.equal(savedRoster.guests[0].id,guestId);
  assert.equal(savedRoster.guests[0].attending,'no');
  assert.equal(savedRoster.guests.length,3);
  const newId=savedRoster.guests[2].id;
  assert.match(newId,/^[a-f0-9-]{36}$/);
  assert.notEqual(newId,guestId);
  assert.equal((await (await post('invitation',{slug:'test-wedding',guestId:newId})).json()).guest.side,'groom');
  assert.equal((await (await post('invitation',{slug:'test-wedding',guestId})).json()).guest.name,'Tên đã sửa');
  assert.deepEqual({...data,studio:{...data.studio,guests:initialGuests}},originalPayload);
  assert.equal((await saveRoster(data.studio.guests,initialRoster.updatedAt)).status,409);
  assert.equal((await saveRoster(data.studio.guests.slice(1))).status,400);
  assert.equal((await saveRoster([...data.studio.guests,{...newDraft,id:demoId}])).status,400);
  assert.equal((await saveRoster([...data.studio.guests,data.studio.guests[0]])).status,400);
  assert.equal((await saveRoster([...data.studio.guests,{...newDraft,side:'wrong'}])).status,400);
  simulateConcurrentWrite=true;
  assert.equal((await saveRoster(data.studio.guests)).status,409);
  simulateConcurrentWrite=false;
  assert.equal((await saveRoster(data.studio.guests.map(g=>g.id===guestId?{...g,revoked:true}:g))).status,200);
  assert.equal((await post('invitation',{slug:'test-wedding',guestId})).status,404);
  assert.equal((await post('submit-invitation-rsvp',response)).status,404);
  assert.equal(writes.length,2);
  let ownerAfter=await (await post('invitation-owner-dashboard',{token:shareToken,ownerProof})).json();
  assert(!ownerAfter.guestManager.guests.some(g=>g.id===guestId));
  assert.equal((await saveRoster(data.studio.guests.map(g=>g.id===guestId?{...g,revoked:false}:g))).status,200);
  assert.equal((await post('invitation',{slug:'test-wedding',guestId})).status,200);
  assert.equal((await (await readRoster()).json()).guests[0].attending,'no');
  assert.equal(guestRsvpId(demoId,guestId),writes[0].body.id);
  assert.equal((await post('submit-invitation-rsvp',{...response,guestId:secondGuest,side:'bride'})).status,200);
  assert.equal(writes.at(-1).body.side,null);
  const rosterBeforeBulk=structuredClone(data.studio.guests);
  assert.equal((await saveRoster([...rosterBeforeBulk,...Array.from({length:247},(_,i)=>({...newDraft,name:'Khách '+i+' '+('a'.repeat(60)),group:'g'.repeat(60)}))])).status,200);
  assert.equal(data.studio.guests.length,250);
  assert.equal(new Set(data.studio.guests.map(g=>g.id)).size,250);
  assert.equal((await saveRoster([...data.studio.guests,newDraft])).status,400);
  data.studio.guests=rosterBeforeBulk;
  expired=true;
  assert.equal((await (await readRoster()).json()).active,false);
  expired=false;
  data.studio.packageTier='109k';
  assert.equal((await readRoster()).status,400);
  data.studio.packageTier='199k';
  publicationPin={presentation_custom_template_id:demoId};
  assert.equal((await readRoster()).status,400);
  publicationPin={};
  data.studio.guests.push({id:'invalid',name:'legacy'});
  assert.equal((await (await readRoster()).json()).invalidCount,1);
  assert.equal((await saveRoster(rosterBeforeBulk)).status,400);
  data.studio.guests=rosterBeforeBulk;
  customerStatus='new';
  assert.equal((await post('submit-invitation-rsvp',response)).status,404);
  customerStatus='confirmed';
  const receipt=await post('status',{idempotencyKey:demoId,submissionToken:token});
  assert.equal(receipt.status,200);
  const progress=await receipt.json();
  assert.equal(progress.requestCode,'REQ-TEST');
  assert.equal(progress.orderStatus,'confirmed');
  assert(!('phone' in progress)&&!('email' in progress));
  const refs=photoRows.map((p,i)=>({photoId:p.id,role:i===0?'cover':'gallery',order:i}));
  assert.equal((await selectedPhotos(customerId,refs)).length,30);
  await assert.rejects(selectedPhotos(customerId,[...refs,{photoId:'extra',role:'gallery',order:30}]));
  const importRows=parseGuestRows('Tên khách\tNhóm\tBên\nChị Lan\tBạn bè\tNhà gái\nAnh An\tĐồng nghiệp\tNhà trai');
  assert.equal(importRows.length,2);assert.equal(importRows[0].side,'bride');assert.equal(importRows[1].group,'Đồng nghiệp');
  assert.equal(parseGuestRows('"Lan, Linh","Bạn bè","Nhà trai"')[0].name,'Lan, Linh');
  const date=saveWeddingDate('2028-02-29','A & B','Địa chỉ, Việt Nam');
  assert(date);assert(decodeURIComponent(date.ics).includes('DTEND;VALUE=DATE:20280301'));
  assert.equal(saveWeddingDate('2027-02-29','A','B'),null);
  assert.equal(normalizeMarketingSource(' Facebook '),'facebook');
  assert.equal(normalizeMarketingSource('private-account'),undefined);
  console.log('PASS: admin roster read/save with authorization, bulk 250 guests, stable IDs, revoke/restore, concurrency protection, official guest isolation, owner-only guest access, stable RSVP upsert, invalid guest rejection, published status, persistent tracking and explicit rotation, 30-photo limit, Excel/CSV paste, calendar leap-day handling, channel whitelist, Studio cleanup dry-run/retry, snapshot authorization and scoped photo reads.');
} finally {
  globalThis.fetch=originalFetch;
  if(originalPublicKey===undefined)delete process.env.SUPABASE_PUBLISHABLE_KEY;else process.env.SUPABASE_PUBLISHABLE_KEY=originalPublicKey;
  if(originalUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=originalUrl;
  if(originalKey===undefined)delete process.env.SUPABASE_SECRET_KEY;else process.env.SUPABASE_SECRET_KEY=originalKey;
  if(originalAbuse===undefined)delete process.env.UPLOAD_ABUSE_SECRET;else process.env.UPLOAD_ABUSE_SECRET=originalAbuse;
  await vite.close();
}
