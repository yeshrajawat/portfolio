export interface TimelineEntry {
  marker: string;
  title: string;
  place: string;
  period: string;
  /** True only for the current job, which is always first. */
  current: boolean;
  results: { headline: string; detail: string }[];
}

export const experience: TimelineEntry[] = [
  {
    marker: 'Now',
    title: 'Software Engineer',
    place: 'RoboMQ',
    period: 'January 2023 to today',
    current: true,
    results: [
      {
        headline: 'CPU use fell from 98% to 0.02%.',
        detail: 'Moved the Azure group service from Java to .NET Core.',
      },
      {
        headline: 'Manual checks fell from 30 minutes to 3 or 4.',
        detail: 'Built a monitor that alerts when HR files don’t arrive.',
      },
      {
        headline: 'Files are reassigned without anyone doing it by hand.',
        detail: 'Automated OneDrive handover when someone leaves.',
      },
    ],
  },
  {
    marker: '2021',
    title: 'Android Development Intern',
    place: 'Climbax Entertainment',
    period: 'June to August 2021',
    current: false,
    results: [
      {
        headline: 'Two Android apps',
        detail:
          'One supporting women’s empowerment, one for running co-working spaces and their smart devices.',
      },
    ],
  },
  {
    marker: '2019',
    title: 'B.Tech in Computer Science',
    place: 'JK Lakshmipat University',
    period: '2019 to 2023',
    current: false,
    results: [],
  },
];
