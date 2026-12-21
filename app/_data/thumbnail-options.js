import { projects } from './projects';

/** Home page "Recent work" list: client web work first, then highlights. */
const featured = [
  'EEMRGE',
  'DS-Graphix',
  'Technewity CRM',
  'DameChess.com',
  'ACCU Bot RAG',
  'DDoS Live Detect',
];

export const thumbnailOptions = featured.map(title => {
  const p = projects.find(item => item.title === title);
  return {
    href: p.href,
    title: p.title,
    image: p.image,
    service:
      p.category === 'Web Development' ? 'Design & Development' : p.category,
  };
});
