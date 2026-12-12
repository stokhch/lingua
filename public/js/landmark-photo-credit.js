import { PHOTO_LICENSES } from './data/landmark-photos.js';
import { esc } from './ui.js';

export function landmarkPhotoCredit(photo, edit) {
  const source = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}`;
  const license = PHOTO_LICENSES[photo.license];
  return `Фото <a href="${source}" target="_blank" rel="noopener">${esc(photo.author)}</a> · ${license ? `<a href="${esc(license)}" target="_blank" rel="noopener">${esc(photo.license)}</a>` : 'общественное достояние'} · ${esc(edit)}`;
}
