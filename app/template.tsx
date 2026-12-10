/**
 * Route template — remounts per navigation, giving each page a subtle CSS
 * entrance (see `.page-enter` in globals.css). Pure CSS: no JS dependency,
 * content is never left invisible, and `prefers-reduced-motion` neutralises it.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
