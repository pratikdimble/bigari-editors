// YouTube videos shown in Projects > YouTube.
// CRUD: add / edit / delete an object in this array — nothing else to change.
//   url        -> any YouTube link (youtu.be/..., watch?v=..., shorts/..., embed/...)
//   title      -> OPTIONAL label shown on hover. Leave '' to show no text, or type the real video title.
//   thumbnail  -> OPTIONAL override. By default it is fetched automatically from YouTube.
export const youtubeVideos = [
  { id: 1, title: '', url: 'https://youtu.be/eW_vzmvNUSU' },
  { id: 2, title: '', url: 'https://youtu.be/zPse3Pri7m4' },
  { id: 3, title: '', url: 'https://youtu.be/wR8PSNjhcIQ' },
  { id: 4, title: '', url: 'https://youtu.be/IIl6vYMSqek' },
  { id: 5, title: '', url: 'https://youtu.be/0z3KHKczF3Y' },
];

// Pulls the 11-character video id out of any YouTube URL form.
export const getYoutubeId = (url = '') => {
  const m = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : '';
};

export const youtubeProjects = youtubeVideos.map((v, i) => {
  const videoId = getYoutubeId(v.url);
  return {
    ...v,
    alt: v.title || `YouTube video ${i + 1}`,
    videoId,
    thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    fallback: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
});
