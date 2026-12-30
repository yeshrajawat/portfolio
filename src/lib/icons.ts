import type { SvgComponent } from 'astro/types';
import { toolGroups } from '@/data/tools';

const files = import.meta.glob<{ default: SvgComponent }>('@/assets/icons/tools/*.svg', { eager: true });

/** The icon in src/assets/icons/tools with this file name, without .svg. */
export function toolIcon(name: string) {
  const file = files[`/src/assets/icons/tools/${name}.svg`];
  if (!file) throw new Error(`No icon called ${name}`);
  return file.default;
}

/** Tools that posts mention but the tools section doesn't list. */
const extra = [
  { name: 'macOS', icon: 'apple' },
  { name: 'Cloudflare', icon: 'cloudflare' },
  { name: 'GitHub', icon: 'github' },
  { name: 'Herdr', icon: 'herdr' },
  { name: 'Hostinger', icon: 'hostinger' },
];
const byName = new Map([...toolGroups.flatMap(({ tools }) => tools), ...extra].map((tool) => [tool.name, tool.icon]));

const black = '#141414';

/** Logo colours. Logos not listed are black, as Apple's and GitHub's are. */
const colours: Record<string, string> = {
  activedirectory: '#0078d4',
  claude: '#d97757',
  cloudflare: '#f38020',
  csharp: '#68217a',
  docker: '#1d63ed',
  dotnet: '#512bd4',
  entra: '#0078d4',
  git: '#f03c2e',
  grafana: '#f46800',
  hostinger: '#673de6',
  javascript: '#f7df1e',
  jenkins: '#d24939',
  junit5: '#25a162',
  kotlin: '#7f52ff',
  kubernetes: '#326ce5',
  mockito: '#5f9a2f',
  openjdk: '#e76f00',
  prometheus: '#e6522c',
  rabbitmq: '#ff6600',
  react: '#149eca',
  rest: '#0b8f8a',
  springboot: '#6db33f',
  sql: '#336791',
  swift: '#f05138',
};

/** The logo's colour, and the colour of the square behind it. JavaScript's yellow needs black. */
export function logoColours(icon: string) {
  return { colour: colours[icon] ?? black, square: icon === 'javascript' ? black : '#ffffff' };
}

/** The logo for a post's tag, if the tag is the name of a tool. */
export function tagIcon(tag: string) {
  return byName.get(tag);
}
