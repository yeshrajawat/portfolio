export interface Quote {
  /** The full recommendation, in the speaker's own words. */
  text: string;
  /** The part to pick out. Must appear in the text exactly. */
  highlight: string;
  name: string;
  role: string;
}

/** The first one stands out in a contrasting colour. */
export const quotes: Quote[] = [
  {
    text: 'I’ve had the opportunity to work with Yesh, who consistently delivers clean, reliable, and scalable Java solutions. He excels at client communication, understanding business needs, and ensuring timely delivery, effectively bridging the gap between technical teams and clients.',
    highlight: 'clean, reliable, and scalable Java solutions',
    name: 'Jitendra Panwar',
    role: 'Senior Software Engineer, Abaqus Inc.',
  },
  {
    text: 'Yesh consistently takes accountability for his work, whether or not it is explicitly expected of him. By investing time in pre-development research, he proactively minimizes the need for refactoring later.',
    highlight: 'proactively minimizes the need for refactoring',
    name: 'Anirudh Rathore',
    role: 'Software Engineer, LoginRadius',
  },
  {
    text: 'Yesh is one of the most organized individuals, managing both tangible and intangible aspects of his work with equal effectiveness. This approach enables him to orchestrate his work efficiently.',
    highlight: 'one of the most organized individuals',
    name: 'Aish Joshi',
    role: 'Software Engineer, RoboMQ',
  },
];
