import { useState } from 'react';

interface CoverProps {
  url: string;
  title: string;
  className?: string;
}

export default function Cover({ url, title, className = '' }: CoverProps) {
  const [failedUrl, setFailedUrl] = useState('');

  if (!url || failedUrl === url) {
    const initials = title
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase();

    return (
      <div className={`cover cover-placeholder ${className}`} aria-label={`${title} (no cover)`}>
        <span>{initials || '?'}</span>
      </div>
    );
  }

  return <img className={`cover ${className}`} src={url} alt={`${title} cover`} loading="lazy" onError={() => setFailedUrl(url)} />;
}
