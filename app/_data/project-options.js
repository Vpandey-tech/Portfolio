import { projects } from './projects';

const toSlide = ({ image }) => ({ type: 'image', source: image });

const byTitle = titles =>
  titles.map(t => projects.find(p => p.title === t)).map(toSlide);

export const projectOptions = {
  first: byTitle([
    'EEMRGE',
    'DameChess.com',
    'DS-Graphix',
    'AI Quoting Platform',
    'Engineering Hub LMS',
  ]),
  second: byTitle([
    'Technewity CRM',
    'DDoS Live Detect',
    'ACCU Bot RAG',
    'Misinfo Classifier',
    'Gesture Control System',
  ]),
};
