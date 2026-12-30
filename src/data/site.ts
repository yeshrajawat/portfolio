import { existsSync } from 'node:fs';

const cvFile = '/cv/yesh-rajawat-cv.pdf';

export const site = {
  name: 'Yesh Rajawat',
  title: 'Yesh Rajawat, Software Engineer',
  description:
    'Yesh Rajawat is a software engineer who builds backend systems, web apps and Mac tools with Java, Spring Boot, C# and React.',
  /** One entry per line. Narrow screens may wrap a line again. */
  headline: ['I build', 'backend systems, web apps', 'and Mac tools.'],
  intro:
    'Software engineer at RoboMQ with 3+ years in Java, Spring Boot and C#. I cut one service’s CPU use from 98% to 5%, and I build my own tools with Claude Code.',
  /** Set CONTACT_EMAIL in .env, or as a GitHub Actions variable. */
  email: (import.meta.env.CONTACT_EMAIL as string | undefined) || null,
  linkedin: 'https://www.linkedin.com/in/yesh-rajawat',
  github: 'https://github.com/yeshrajawat',
  /** Null until the PDF is in public/cv/, so the button never leads nowhere. */
  cv: existsSync(`./public${cvFile}`) ? cvFile : null,
};
