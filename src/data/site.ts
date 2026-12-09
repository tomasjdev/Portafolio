export const site = {
  name: 'Tomás Jiménez',
  role: 'Computer Engineering | Data Analyst',
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/tomasjdev' },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/tom%C3%A1s-jim%C3%A9nez-albornoz/',
    },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/tompics._/' },
    { id: 'gmail', label: 'Gmail', href: 'mailto:jimeneztomas912@gmail.com' },
  ],
} as const satisfies {
  name: string;
  role: string;
  socials: ReadonlyArray<{
    id: 'github' | 'linkedin' | 'instagram' | 'gmail';
    label: string;
    href: string;
  }>;
};
