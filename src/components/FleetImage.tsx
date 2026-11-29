import React, { useState } from 'react';

interface FleetImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  fallbackSrc?: string;
}

export const FleetImage: React.FC<FleetImageProps> = ({
  src,
  fallbackSrc = '/images/fleet/1-to-10-ton-forklift-rental-dubai.webp',
  alt,
  loading = 'lazy',
  decoding,
  width = 800,
  height = 600,
  ...rest
}) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  React.useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={imgSrc}
      alt={alt || 'Nimra Yousif Forklift equipment rental in Dubai, UAE'}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding || (loading === 'eager' ? 'sync' : 'async')}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      {...rest}
    />
  );
};
