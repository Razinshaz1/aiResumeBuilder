import type { ResumeData } from '../types/resume';

export const SAMPLE_RESUME: ResumeData = {
  personal: {
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
  },
  summary:
    'Full-stack software engineer focused on building fast, accessible web products with React, TypeScript, and Node.js. Experienced in translating product specifications into maintainable systems and clean editorial interfaces.',
  education: [
    {
      id: 'edu-sample-1',
      school: 'National Institute of Technology, Surathkal',
      degree: 'B.Tech',
      field: 'Computer Science and Engineering',
      dates: '2019 — 2023',
      location: 'Surathkal, India',
    },
  ],
  experience: [
    {
      id: 'exp-sample-1',
      company: 'Northstar Systems',
      role: 'Software Engineer',
      dates: 'Jul 2023 — Present',
      location: 'Bengaluru, India',
      highlights:
        'Built modular React and TypeScript workflows serving 40,000+ monthly active users.\nReduced initial bundle size by 28% through route-level splitting and asset cleanup.\nCollaborated with design and backend teams to ship a unified form and preview architecture.',
    },
    {
      id: 'exp-sample-2',
      company: 'Kestrel Labs',
      role: 'Software Engineering Intern',
      dates: 'Jan 2023 — Jun 2023',
      location: 'Remote',
      highlights:
        'Implemented REST API endpoints and client state adapters for internal review dashboards.\nWrote documentation and UI component contracts for onboarding new frontend engineers.',
    },
  ],
  projects: [
    {
      id: 'proj-sample-1',
      name: 'Trackline',
      stack: 'React, TypeScript, Vite',
      link: 'https://github.com/aaravmehta/trackline',
      description:
        'Structured project tracker featuring sequential step gating, local persistence, and printable summary views.',
    },
    {
      id: 'proj-sample-2',
      name: 'Briefnote',
      stack: 'TypeScript, Node.js, PostgreSQL',
      link: 'https://github.com/aaravmehta/briefnote',
      description:
        'Minimalist markdown workspace designed for engineering specs and long-form technical writing.',
    },
  ],
  skills: 'TypeScript, JavaScript, React, Vite, HTML, CSS, Node.js, PostgreSQL, Git, REST APIs',
  links: {
    github: 'https://github.com/aaravmehta',
    linkedin: 'https://linkedin.com/in/aaravmehta',
  },
};
