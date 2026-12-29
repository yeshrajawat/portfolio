import { existsSync } from 'node:fs';

const cvFile = '/cv/yesh-rajawat-cv.pdf';

export const site = {
  name: 'Yesh Rajawat',
  title: 'Yesh Rajawat, software engineer',
  description:
    'Yesh Rajawat is a software engineer who builds backend systems, web apps and Mac tools with Java, Spring Boot, C# and React.',
  /** One entry per line. Narrow screens may wrap a line again. */
  headline: ['I build', 'backend systems, web apps', 'and Mac tools.'],
  intro:
    'Software engineer working in Java, Spring Boot, C# and React. I use AI agents to build and ship faster.',
  /** Set CONTACT_EMAIL in .env, or as a GitHub Actions variable. */
  email: (import.meta.env.CONTACT_EMAIL as string | undefined) || null,
  linkedin: 'https://www.linkedin.com/in/yesh-rajawat',
  github: 'https://github.com/yeshrajawat',
  /** Null until the PDF is in public/cv/, so the button never leads nowhere. */
  cv: existsSync(`./public${cvFile}`) ? cvFile : null,
};
