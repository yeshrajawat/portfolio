export interface TimelineEntry {
  marker: string;
  title: string;
  place: string;
  period: string;
  /** True only for the current job, which is always first. */
  current: boolean;
  /** Cards, three at most. With three, the middle one is widest. */
  results: {
    /** The large text: a number or a word or two. */
    headline: string;
    detail: string;
  }[];
}

export const experience: TimelineEntry[] = [
  {
    marker: 'Now',
    title: 'Software Engineer',
    place: 'RoboMQ',
    period: 'June 2025 to today',
    current: true,
    results: [
      { headline: '100,000+', detail: 'Records a day in our Spring Boot, RabbitMQ and Kubernetes system' },
      {
        headline: 'Access reviews',
        detail:
          'Automated for our identity governance platform, with Access Certification and reviewer assignment',
      },
      { headline: '15,000', detail: 'Employees in one sync from HR systems to Entra ID and Active Directory' },
    ],
  },
  {
    marker: '2023',
    title: 'Associate Software Engineer',
    place: 'RoboMQ',
    period: 'July 2023 to June 2025',
    current: false,
    results: [
      { headline: '98% to 5%', detail: 'CPU use, after moving a Java service to .NET Core' },
      { headline: 'File handover', detail: 'OneDrive files are handed over automatically when someone leaves' },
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
        headline: '2 Android apps',
        detail:
          'One supporting women’s empowerment, one for running co-working spaces and their smart devices',
      },
    ],
  },
];
