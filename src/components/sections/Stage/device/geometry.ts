import type { IconId } from '@/src/components/ui/AppIcon';
import { brands, stage } from '@/src/content/site';

/**
 * The phone and its home screen, in phone points. The device lays its grid
 * out from these numbers and the stage lands each piece of the collage on
 * them, so a piece always closes exactly onto its icon and the app always
 * opens out of the Today icon's true center.
 */

export const PHONE = { w: 390, h: 844, r: 55, bezel: 13 };

/** The Dynamic Island on the phone's screen. */
export const PHONE_ISLAND = { top: 11, w: 124, h: 36 };

export const HOME_GRID = {
  top: 252,
  left: 27,
  /** Four columns across the 336pt between the margins. */
  column: 84,
  icon: 62,
  labelGap: 6,
  label: 16,
  rowGap: 22,
};

/** iOS's continuous-corner icon radius, as a fraction of the icon's size. */
export const ICON_RADIUS = 0.2237;

/** The home screen's icons in grid order, each labeled with its app's short name from site.ts. */
export const HOME_ICONS: { id: IconId; label: string }[] = [
  { id: 'american', label: brands.american.label },
  { id: 'fred', label: brands.fred.label },
  { id: 'taxact', label: brands.taxact.label },
  { id: 'consumer', label: brands.consumer.label },
  { id: 'bilfinger', label: brands.bilfinger.label },
  { id: 'today', label: stage.app },
];

/** Henri lives on the home screen as a widget: a 360 x 170 widget drawn at 338pt wide. */
export const HOME_WIDGET = { x: 26, y: 66, w: 338, scale: 338 / 360 };

/** Center of the icon in a home screen slot. */
export function homeSlot(index: number) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  const rowHeight = HOME_GRID.icon + HOME_GRID.labelGap + HOME_GRID.label + HOME_GRID.rowGap;
  return {
    x: HOME_GRID.left + HOME_GRID.column * col + HOME_GRID.column / 2,
    y: HOME_GRID.top + rowHeight * row + HOME_GRID.icon / 2,
  };
}

export function homeSlotOf(id: IconId) {
  return homeSlot(HOME_ICONS.findIndex(icon => icon.id === id));
}

/** The Today icon, which the app opens out of. */
export const TODAY = homeSlotOf('today');

/** The Today icon's rect as a clip on the phone's content box. */
export const TODAY_CLIP = (() => {
  const half = HOME_GRID.icon / 2;
  const radius = Math.round(HOME_GRID.icon * ICON_RADIUS * 100) / 100;
  return `inset(${TODAY.y - half}px ${PHONE.w - TODAY.x - half}px ${PHONE.h - TODAY.y - half}px ${TODAY.x - half}px round ${radius}px)`;
})();

export const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)';
