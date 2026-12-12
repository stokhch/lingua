// Ссылки популярной песни: прямая запись на YouTube (yt), официальный клип в Apple Music или поиск;
// Яндекс Музыка и Spotify — поиск по исполнителю и названию (для карачаево-балкарского Spotify не показываем: там почти нет этих песен).
export const hitLinks = (h, lang) => {
  const q = encodeURIComponent(`${h.artist.replace(/\s*\(.*\)/, '')} ${h.title}`);
  const youtube = h.yt ? `https://www.youtube.com/watch?v=${h.yt}` : `https://www.youtube.com/results?search_query=${q}`;
  return [
    ...(h.yt || !h.appleVideo ? [{ title: 'YouTube', href: youtube }] : []),
    ...(h.appleVideo ? [{ title: 'Клип в Apple Music', href: h.appleVideo }] : []),
    { title: 'Яндекс Музыка', href: `https://music.yandex.ru/search?text=${q}` },
    ...(lang.id === 'krc' ? [] : [{ title: 'Spotify', href: `https://open.spotify.com/search/${q}` }])
  ];
};

// Где послушать песню: прямая запись (t.yt) или поиск на YouTube (t.listen или название).
export function songListen(t) {
  if (t.kind !== 'song') return null;
  if (t.yt && /^[\w-]{11}$/.test(t.yt)) return { href: `https://www.youtube.com/watch?v=${t.yt}`, label: t.audio ? 'аудиозапись на YouTube' : 'запись на YouTube' };
  const q = t.listen || String(t.title || '').replace(/[«»]/g, '').replace(/\s+—.*$/, '');
  return q ? { href: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, label: 'найти запись на YouTube (поиск)' } : null;
}
