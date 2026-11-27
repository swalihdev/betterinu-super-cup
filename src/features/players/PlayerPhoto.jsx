import React, { useState } from 'react';
import { Heart, UserRound } from 'lucide-react';
import { cloudinaryService } from '../../services/cloudinary/cloudinary.service';
import './player-photo.css';

// The two reviewed clean portraits are stored inline. Match the image rather
// than the player so an administrator's replacement always gets safe framing.
const cleanPortraits = new Map([
  [108127, '4pDeILzrEABUGyKKKKmKtX//Z'],
  [98791, 'P/wAcrbqlKVb1QkpSlEX/2Q=='],
]);

function isCleanPortrait(source) {
  const ending = cleanPortraits.get(source?.length);
  return Boolean(ending && source.startsWith('data:image/') && source.endsWith(ending));
}

export function PlayerPhoto({
  source,
  className = '',
  alt = '',
  loading = 'lazy',
  small = false,
  supporter = false,
  children,
}) {
  const url = cloudinaryService.getOptimizedPortraitUrl(source, small ? { width: 120, height: 150 } : undefined);
  const [failedUrl, setFailedUrl] = useState(null);
  const hasImage = url && url !== failedUrl;
  const kind = !hasImage ? 'missing' : isCleanPortrait(url) ? 'portrait' : 'contained';
  const Placeholder = supporter ? Heart : UserRound;

  return (
    <span className={`player-photo ${className}`} data-photo-kind={kind}>
      {hasImage ? (
        <img src={url} alt={alt} loading={loading} decoding="async" draggable={false} onError={() => setFailedUrl(url)} />
      ) : <Placeholder className="player-photo-placeholder" aria-hidden="true" />}
      {children}
    </span>
  );
}
