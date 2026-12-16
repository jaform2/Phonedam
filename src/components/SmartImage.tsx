import React, { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  unavailableLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  unavailableLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50/70 to-slate-100 text-slate-500 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Smartphone className="w-10 h-10 text-blue-700/60 mb-2" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="text-xs font-semibold text-slate-700 line-clamp-2 max-w-[180px]">
            {fallbackTitle}
          </span>
        )}
        {unavailableLabel && (
          <span className="text-[11px] text-slate-500 mt-1 max-w-[190px]">
            {unavailableLabel}
          </span>
        )}
      </div>
    );
  }

  const resolvedSrc = src.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${src}` : src;
  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
};
