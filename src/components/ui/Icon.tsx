export default function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  return <i className={`bi bi-${name} ${className}`.trim()} style={{ fontSize: size }} aria-hidden="true" />;
}
