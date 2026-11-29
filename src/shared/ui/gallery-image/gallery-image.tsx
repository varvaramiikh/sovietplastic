import { useEffect, useRef, useState } from 'react';
import Image from '../image/image.tsx';
import type { GalleryFrame, GalleryImageProps } from './gallery-image.logic';
import './gallery-image.module.css';

export default function GalleryImage({ src, alt = '' }: GalleryImageProps) {
  const [frames, setFrames] = useState<GalleryFrame[]>([{ src, alt, active: true }]);
  const requested = useRef(src);
  const animationFrames = useRef<number[]>([]);

  useEffect(() => {
    requested.current = src;
    setFrames(previous => {
      const current = previous.find(frame => frame.active) || previous[previous.length - 1];
      if (current.src === src) return [{ ...current, alt, active: true }];
      return [current, { src, alt, active: false }];
    });
  }, [src, alt]);

  useEffect(() => () => {
    animationFrames.current.forEach(cancelAnimationFrame);
  }, []);

  function reveal(loaded: string) {
    if (loaded !== requested.current) return;
    animationFrames.current.forEach(cancelAnimationFrame);
    animationFrames.current = [];
    animationFrames.current.push(requestAnimationFrame(() => {
      animationFrames.current.push(requestAnimationFrame(() => {
        if (loaded !== requested.current) return;
        setFrames(previous => previous.map(frame => ({ ...frame, active: frame.src === loaded })));
        animationFrames.current = [];
      }));
    }));
  }

  return (
    <div className="galleryImage">
      {frames.map(frame => (
        <Image
          key={frame.src}
          src={frame.src}
          alt={frame.src === src ? alt : ''}
          aria-hidden={frame.src !== src || undefined}
          className={`galleryImageLayer${frame.active ? ' isActiveLayer' : ''}`}
          onLoad={() => reveal(frame.src)}
          onTransitionEnd={event => {
            if (event.propertyName === 'opacity' && frame.src !== requested.current) {
              setFrames(previous => previous.filter(image => image.active || image.src === requested.current));
            }
          }}
        />
      ))}
    </div>
  );
}
