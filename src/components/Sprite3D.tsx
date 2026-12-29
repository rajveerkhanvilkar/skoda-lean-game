import React from 'react';
import { getSpriteDataUri, SpriteId } from '../utils/spriteCatalog';

interface Sprite3DProps {
  id: SpriteId;
  size?: number | string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Sprite3D: React.FC<Sprite3DProps> = ({
  id,
  size = 28,
  alt = '',
  className,
  style,
}) => (
  <img
    src={getSpriteDataUri(id)}
    alt={alt}
    width={typeof size === 'number' ? size : undefined}
    height={typeof size === 'number' ? size : undefined}
    draggable={false}
    className={className}
    style={{
      width: size,
      height: size,
      objectFit: 'contain',
      display: 'inline-block',
      flexShrink: 0,
      filter: 'drop-shadow(0 3px 5px rgba(0, 0, 0, 0.28))',
      ...style,
    }}
  />
);
