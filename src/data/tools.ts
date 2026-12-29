export interface ToolGroup {
  name: string;
  /** `icon` is a file name in src/assets/icons/tools, without .svg. */
  tools: { name: string; icon: string }[];
}

export const toolGroups: ToolGroup[] = [
  {
    name: 'Languages',
    tools: [
      { name: 'Java', icon: 'openjdk' },
      { name: 'C#', icon: 'csharp' },
      { name: 'SQL', icon: 'sql' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Kotlin', icon: 'kotlin' },
      { name: 'Swift', icon: 'swift' },
    ],
  },
  {
    name: 'Backend',
    tools: [
      { name: 'Spring Boot', icon: 'springboot' },
      { name: '.NET Core', icon: 'dotnet' },
      { name: 'RabbitMQ', icon: 'rabbitmq' },
      { name: 'REST APIs', icon: 'rest' },
    ],
  },
  { name: 'AI', tools: [{ name: 'Claude Code', icon: 'claude' }] },
  {
    name: 'Shipping and monitoring',
    tools: [
      { name: 'Kubernetes', icon: 'kubernetes' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Git', icon: 'git' },
      { name: 'Jenkins', icon: 'jenkins' },
      { name: 'Prometheus', icon: 'prometheus' },
      { name: 'Grafana', icon: 'grafana' },
    ],
  },
  {
    name: 'Identity',
    tools: [
      { name: 'Entra ID', icon: 'entra' },
      { name: 'Active Directory', icon: 'activedirectory' },
      { name: 'Google Directory', icon: 'google' },
    ],
  },
  {
    name: 'Web and testing',
    tools: [
      { name: 'React', icon: 'react' },
      { name: 'JUnit 5', icon: 'junit5' },
      { name: 'Mockito', icon: 'mockito' },
    ],
  },
];
