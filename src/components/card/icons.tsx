import type { ReactNode, SVGProps } from "react";

const Icon = ({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

export const icons = {
  save: (
    <Icon>
      <circle cx="10" cy="8" r="4" />
      <path d="M3 20c.6-4 3.4-6 7-6 1.6 0 3 .4 4.2 1.2M18 14v6M15 17h6" />
    </Icon>
  ),
  call: (
    <Icon>
      <path d="M6.2 3.5h3l1.6 4.3-2 1.6a12 12 0 0 0 5.8 5.8l1.6-2 4.3 1.6v3c0 1.2-1 2.2-2.2 2.1C10.5 19.4 4.6 13.5 4.1 5.7 4 4.5 5 3.5 6.2 3.5Z" />
    </Icon>
  ),
  text: (
    <Icon>
      <path d="M12 4c5 0 8.7 3.2 8.7 7.3s-3.7 7.3-8.7 7.3c-1.1 0-2.1-.1-3-.4L4.3 20l1.2-3.7c-1.4-1.3-2.2-3-2.2-5C3.3 7.2 7 4 12 4Z" />
    </Icon>
  ),
  mail: (
    <Icon>
      <rect x="3.2" y="5.2" width="17.6" height="13.6" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </Icon>
  ),
  book: (
    <Icon>
      <rect x="3.7" y="5" width="16.6" height="15.2" rx="2" />
      <path d="M3.7 10h16.6M8 3v4M16 3v4M9.3 15l2 2 3.6-3.8" />
    </Icon>
  ),
  work: (
    <Icon>
      <rect x="2.8" y="4.5" width="18.4" height="12.6" rx="2" />
      <path d="M2.8 8.3h18.4M9 20.5h6" />
    </Icon>
  ),
  share: (
    <Icon>
      <path d="M12 15V3.5M8 7l4-3.6L16 7M6.5 11H5v9.5h14V11h-1.5" />
    </Icon>
  ),
};
