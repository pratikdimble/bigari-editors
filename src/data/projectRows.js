// Projects > Podcast / Vlogs / Shows (YouTube rows).
//
// HOW TO ADD A VIDEO (no coding needed):
//   1. Find the row below (Podcast, Vlogs or Shows).
//   2. Paste the YouTube link between quotes inside that row's  links: [ ... ]  list, and put a comma after it.
//        links: [
//          'https://youtu.be/AAAAAAAAAAA',
//          'https://www.youtube.com/watch?v=BBBBBBBBBBB',
//        ],
//      Any YouTube link works (youtu.be/..., watch?v=..., shorts/..., embed/...). The thumbnail is automatic.
//   3. Save, commit and push. The site updates by itself.
// HOW TO REMOVE: delete that link's line.
// There is no limit on the number of videos. Until a row has 5 videos, the empty spots show "Video coming soon".
// To rename a row, change its title / subtitle.
import { getYoutubeId } from './youtube';

const MIN_CARDS = 5; // empty "coming soon" cards are added until a row has this many (set 0 to hide them)

const slots = (links) => {
  const list = links.map((l) => String(l || '').trim()).filter(Boolean);
  while (list.length < MIN_CARDS) list.push('');
  return list.map((url, i) => {
    const videoId = getYoutubeId(url);
    return {
      id: i + 1,
      url,
      videoId,
      alt: `Video ${i + 1}`,
      thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg` : '',
      fallback: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
    };
  });
};

const rows = [
  {
    key: 'podcast',
    title: 'Podcast',
    subtitle: 'Long-form conversations, edited to flow',
    links: [
      // paste Podcast YouTube links here, one per line:
    ],
  },
  {
    key: 'vlogs',
    title: 'Vlogs',
    subtitle: 'Everyday stories, cut with personality',
    links: [
      // paste Vlogs YouTube links here, one per line:
    ],
  },
  {
    key: 'shows',
    title: 'Shows',
    subtitle: 'Episodes and series, polished end to end',
    links: [
      // paste Shows YouTube links here, one per line:
    ],
  },
];

export const projectRows = rows.map(({ links, ...row }) => ({ ...row, videos: slots(links) }));
