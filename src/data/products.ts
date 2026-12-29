import type { ImageMetadata } from 'astro';
import floatnote from '@/assets/floatnote.png';
import floatnoteIcon from '@/assets/icons/floatnote.png';
import jsonportIcon from '@/assets/icons/jsonport.svg';
import lidawakeIcon from '@/assets/icons/lidawake.png';
import lidawake from '@/assets/lidawake.png';

export interface Product {
  name: string;
  icon: ImageMetadata;
  description: string;
  /** Left out for the featured product, which has a recorded tour. */
  image?: ImageMetadata;
  imageAlt?: string;
  primary: { label: string; href: string };
  source: string;
  /** Exactly one product is featured. */
  featured: boolean;
}

export const products: Product[] = [
  {
    name: 'JSONPort',
    icon: jsonportIcon,
    description:
      'Explore, compare and convert JSON and XML. It runs entirely in your browser, so nothing you paste is uploaded.',
    primary: { label: 'Open JSONPort', href: 'https://jsonport.in' },
    source: 'https://github.com/yeshrajawat/jsonport',
    featured: true,
  },
  {
    name: 'LidAwake',
    icon: lidawakeIcon,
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
    icon: floatnoteIcon,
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
