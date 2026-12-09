interface FiguralDiagramProps {
  svg: string;
  alt: string;
  className?: string;
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function FiguralDiagram({ svg, alt, className = '' }: FiguralDiagramProps) {
  const src = `data:image/svg+xml;base64,${utf8ToBase64(svg)}`;
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
