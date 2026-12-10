// * a template (unlike a layout) remounts on every navigation, so each page fades in
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="pointer-fine:animate-fade-up">{children}</div>;
}
