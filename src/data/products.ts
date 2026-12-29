import type { ImageMetadata } from 'astro';
import floatnote from '@/assets/floatnote.png';
import jsonport from '@/assets/jsonport.png';
import lidawake from '@/assets/lidawake.png';

export interface Product {
  name: string;
  description: string;
  image: ImageMetadata;
  imageAlt: string;
  primary: { label: string; href: string };
  source: string;
  /** Exactly one product is featured. */
  featured: boolean;
}

export const products: Product[] = [
  {
    name: 'JSONPort',
    description:
      'Explore, repair, compare and convert JSON. It runs entirely in your browser, so nothing you paste is uploaded.',
    image: jsonport,
    imageAlt: 'JSONPort showing a JSON document with search results and statistics',
    primary: { label: 'Open JSONPort', href: 'https://jsonport.in' },
    source: 'https://github.com/yeshrajawat/jsonport',
    featured: true,
  },
  {
    name: 'LidAwake',
    description: 'Keeps your Mac running with the lid closed, with an optional timer.',
    image: lidawake,
    imageAlt: 'LidAwake menu with its switch on and a timer counting down',
    primary: {
      label: 'Download LidAwake',
      href: 'https://github.com/yeshrajawat/LidAwake/releases/latest',
    },
    source: 'https://github.com/yeshrajawat/LidAwake',
    featured: false,
  },
  {
    name: 'FloatNote',
    description:
      'A floating button that opens into a short list of notes and reminds you every hour.',
    image: floatnote,
    imageAlt: 'FloatNote open beside its round button, showing a list of three notes',
    primary: {
      label: 'Download FloatNote',
      href: 'https://github.com/yeshrajawat/FloatNote/releases/latest',
    },
    source: 'https://github.com/yeshrajawat/FloatNote',
    featured: false,
  },
];
