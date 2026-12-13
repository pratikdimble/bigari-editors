// Team section. CRUD: add / edit / delete an object in this array — nothing else to change.
//   image     -> file name (without extension) of a photo inside src/assets/team-photos/
//                e.g. 'teamMember1' -> src/assets/team-photos/teamMember1.jpeg  (.jpg/.jpeg/.png/.webp all work)
//   name      -> shown under the photo
//   role      -> small text under the name
//   featured  -> OPTIONAL. true = shown big and centered on top (the Founder). Everyone else forms the row below.
//   position  -> OPTIONAL. Where to focus the crop, 'x% y%' (default '50% 25%'). Raise y to show lower parts of the photo.
export const team = [
  { id: 5, image: 'teamMember5', name: 'Shubham Botre', role: 'Founder', position: '50% 36%', featured: true },
  { id: 4, image: 'teamMember4', name: 'Ajinkya Deshmukh', role: 'Co-founder and HR', position: '55% 28%' },
  { id: 1, image: 'teamMember1', name: 'Aditya Sunil Gavhane', role: 'Social media head', position: '50% 46%' },
  { id: 2, image: 'teamMember2', name: 'Sakshi Savardekar', role: 'Senior video editor', position: '50% 6%' },
  { id: 3, image: 'teamMember3', name: 'Dhruv Patel', role: 'Video editor', position: '50% 24%' },
];

// Every image in the folder, bundled by Vite and looked up by file name.
const files = import.meta.glob('../assets/team-photos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const byName = Object.fromEntries(
  Object.entries(files).map(([path, src]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), src]),
);

export const teamMembers = team.map((m) => ({ ...m, src: byName[m.image] || '' }));
