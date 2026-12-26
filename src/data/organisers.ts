export interface Organiser {
  name: string;
  role: string;
  company: string;
  twitter?: string;
  linkedin: string;
  website?: string;
  image: string;
}

export const organisers: Organiser[] = [
  {
    name: 'James McLeod',
    role: 'Open Source Program Lead',
    company: 'NatWest Group',
    linkedin: 'https://www.linkedin.com/in/jamesmcleod/',
    image: '/organisers/james.jpg',
  },
  {
    name: 'Jordan Potts',
    role: 'Head of Technology',
    company: 'Albany Growth',
    linkedin: 'https://www.linkedin.com/in/jordan-potts-albany/',
    image: '/organisers/jordan.jpg',
  },
  {
    name: 'Will Laing',
    role: 'Co-Founder',
    company: 'Plan:it',
    linkedin: 'https://www.linkedin.com/in/willhlaing/',
    image: '/organisers/will.jpg',
  },
];
