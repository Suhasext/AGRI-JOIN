import type { CSSProperties } from 'react';
import arrowRight from '../assets/figma/arrow-right.svg';
import back from '../assets/figma/back.svg';
import chevronDown from '../assets/figma/chevron-down.svg';
import person from '../assets/figma/person.svg';
import pin from '../assets/figma/pin.svg';
import measure from '../assets/figma/measure.svg';
import leaf from '../assets/figma/leaf.svg';
import tools from '../assets/figma/tools.svg';
import check from '../assets/figma/check-lg.svg';
import user from '../assets/figma/user-farmer.svg';
import cloudUpload from '../assets/figma/cloud-upload.svg';
import home from '../assets/figma/nav-home.svg';
import list from '../assets/figma/nav-list.svg';
import map from '../assets/figma/nav-map.svg';
import plus from '../assets/figma/nav-plus.svg';
import chat from '../assets/figma/nav-chat.svg';
import search from '../assets/figma/nav-search.svg';
import doc from '../assets/figma/nav-doc.svg';
import direction from '../assets/figma/direction.svg';
import users from '../assets/figma/users.svg';
import cash from '../assets/figma/cash-white.svg';

/** Single-colour stroke icons exported from Figma. Rendered as CSS masks so they take `currentColor`. */
const ICONS = {
  arrowRight,
  back,
  chevronDown,
  person,
  pin,
  measure,
  leaf,
  tools,
  check,
  user,
  cloudUpload,
  home,
  list,
  map,
  plus,
  chat,
  search,
  doc,
  direction,
  users,
  cash,
} as const;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/** Decorative icon; always hidden from assistive technology. Put meaning in adjacent text. */
export function Icon({ name, size = 20, className, style }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={className ? `icon ${className}` : 'icon'}
      style={{ '--icon-src': `url("${ICONS[name]}")`, '--icon-size': `${size}px`, ...style } as CSSProperties}
    />
  );
}
