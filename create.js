import {saveDraft} from './draft-store.js';
const el = id => document.getElementById(id);
const form = el('form');
const photos = form.elements.photos;
let previews = [];
photos.addEventListener('change', () => {
  previews.forEach(url => URL.revokeObjectURL(url));
  previews = [];
  el('thumbnails').replaceChildren();
  for (const file of Array.from(photos.files).slice(0,20)) {
    const img = new Image();
    img.alt = file.name;
    img.src = URL.createObjectURL(file);
    previews.push(img.src);
    el('thumbnails').append(img);
  }
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  el('publish').disabled = true;
  try {
    const images = Array.from(photos.files);
    const music = form.elements.music.files[0];
    const mb = 1024 * 1024;
    if (images.length > 20 || images.some(file => file.size > 5*mb)) throw Error('最多 20 张照片，每张不超过 5 MB。');
    if (music && music.size > 16*mb) throw Error('音乐文件超过 16 MB。');
    if (images.reduce((sum,file) => sum+file.size,music?.size || 0) > 42*mb) throw Error('文件合计超过 42 MB。');
    el('status').textContent = '正在保存信件与文件…';
    const {recipient,title,message,sender} = form.elements;
    await saveDraft({recipient:recipient.value,title:title.value,message:message.value,sender:sender.value,photos:images,music});
    location.assign('./');
  } catch(error) {
    el('status').textContent = error.message;
  } finally { el('publish').disabled = false; }
});
