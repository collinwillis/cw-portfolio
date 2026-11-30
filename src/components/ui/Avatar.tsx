import type { CSSProperties, HTMLAttributes } from 'react';
import { profile } from '@/src/content/site';
import styles from './Avatar.module.css';

interface AvatarProps extends HTMLAttributes<HTMLElement> {
  size?: number;
  /** Data attributes (e.g. a timeline hook) land on the frosted element itself. */
  [data: `data-${string}`]: string | boolean | undefined;
}

/**
 * The account picture: Collin's photo once there is one, otherwise his
 * initials on frosted glass, the way a Mac shows an account without a photo.
 * The lock screen opens on it, and the conversation at the end is with it.
 */
export default function Avatar({ size = 76, className, style, ...rest }: AvatarProps) {
  const vars = { '--size': `${size}px`, ...style } as CSSProperties;
  const classes = [styles.avatar, className].filter(Boolean).join(' ');

  if (profile.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...rest}
        className={classes}
        style={vars}
        src={profile.avatar}
        alt=""
        width={size}
        height={size}
        data-photo
      />
    );
  }

  return (
    <span {...rest} className={classes} style={vars} aria-hidden>
      {profile.initials}
    </span>
  );
}
