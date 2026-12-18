const dialog=document.querySelector('#request-dialog');
const form=document.querySelector('#request-form');
const summary=document.querySelector('#summary');
const service=document.querySelector('#service');
const district=document.querySelector('#district');
const locationField=document.querySelector('#location');
const locStatus=document.querySelector('#location-status');
const requestText=document.querySelector('#request-text');
const copyStatus=document.querySelector('#copy-status');
const openRequest=(options={})=>{
  form.hidden=false; summary.hidden=true; form.style.display='grid'; copyStatus.textContent='';
  if(options.service)service.value=options.service;
  if(options.district)district.value=options.district;
  if(!dialog.open)dialog.showModal();
  if(options.locate) locate();
};
document.querySelectorAll('[data-request]').forEach(btn=>btn.addEventListener('click',()=>openRequest()));
document.querySelectorAll('[data-service]').forEach(btn=>btn.addEventListener('click',()=>openRequest({service:btn.dataset.service})));
document.querySelectorAll('[data-district]').forEach(btn=>btn.addEventListener('click',()=>openRequest({district:btn.dataset.district})));
document.querySelectorAll('[data-location]').forEach(btn=>btn.addEventListener('click',()=>openRequest({locate:true})));
document.querySelector('.close-button').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
function locate(){
 if(!navigator.geolocation){locStatus.textContent='Tarayıcınız konum paylaşımını desteklemiyor. Lütfen adresi yazın.';return}
 locStatus.textContent='Konumunuz alınıyor…';
 navigator.geolocation.getCurrentPosition(({coords})=>{locationField.value='https://maps.google.com/?q='+coords.latitude.toFixed(6)+','+coords.longitude.toFixed(6);locStatus.textContent='Konum eklendi. İsterseniz adresi düzenleyebilirsiniz.';},()=>{locStatus.textContent='Konum alınamadı. İzinleri kontrol edin veya adresinizi yazın.';},{enableHighAccuracy:false,timeout:10000,maximumAge:60000});
}
document.querySelector('#use-location').addEventListener('click',locate);
form.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form);const rows=['ADANA YOL YARDIM TALEBİ','Hizmet: '+data.get('service'),'İlçe: '+(data.get('district')==='Seçiniz'?'Belirtilmedi':data.get('district')),'Konum: '+data.get('location')];if(data.get('phone'))rows.push('Telefon: '+data.get('phone'));if(data.get('notes'))rows.push('Araç / sorun: '+data.get('notes'));requestText.textContent=rows.join('\n');form.hidden=true;form.style.display='none';summary.hidden=false;copyStatus.textContent='';document.querySelector('#copy-request').focus();});
document.querySelector('#copy-request').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(requestText.textContent);copyStatus.textContent='Talep kopyalandı.';}catch{const range=document.createRange();range.selectNodeContents(requestText);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);copyStatus.textContent='Talep metni seçildi. Kopyalama tuşlarını kullanabilirsiniz.';}});
document.querySelector('#edit-request').addEventListener('click',()=>{form.hidden=false;form.style.display='grid';summary.hidden=true;service.focus();});
const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#nav');
toggle.addEventListener('click',()=>{const next=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(next));toggle.setAttribute('aria-label',next?'Menüyü kapat':'Menüyü aç');nav.classList.toggle('open',next);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Menüyü aç');}));
document.querySelector('#year').textContent=new Date().getFullYear();
