// Ссылки популярной песни (общие для всех языков): YouTube — официальное видео (yt), если оно есть, иначе поиск;
// Яндекс Музыка и Spotify — поиск по исполнителю и названию (для карачаево-балкарского Spotify не показываем: там почти нет этих песен).
export const hitLinks = (h, lang) => {
  const q = encodeURIComponent(`${h.artist.replace(/\s*\(.*\)/, '')} ${h.title}`);
  return [
    { title: 'YouTube', href: h.yt ? `https://www.youtube.com/watch?v=${h.yt}` : `https://www.youtube.com/results?search_query=${q}` },
    { title: 'Яндекс Музыка', href: `https://music.yandex.ru/search?text=${q}` },
    ...(lang.id === 'krc' ? [] : [{ title: 'Spotify', href: `https://open.spotify.com/search/${q}` }])
  ];
};

// Где послушать песню: официальная запись на YouTube (t.yt, проверена вручную), иначе — поиск на YouTube (t.listen или название).
export function songListen(t) {
  if (t.kind !== 'song') return null;
  if (t.yt && /^[\w-]{11}$/.test(t.yt)) return { href: `https://www.youtube.com/watch?v=${t.yt}`, label: 'запись на YouTube' };
  const q = t.listen || String(t.title || '').replace(/[«»]/g, '').replace(/\s+—.*$/, '');
  return q ? { href: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, label: 'найти запись на YouTube (поиск)' } : null;
}
