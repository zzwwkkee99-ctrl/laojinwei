import heroImg from '@/assets/images/hero_jasmine_tea_craft_1795616614815.jpg';
import giftImg from '@/assets/images/tea_gift_box_zhigu_1795616615775.jpg';
import looseImg from '@/assets/images/tea_loose_gaosui_1795616616377.jpg';
import teahouseImg from '@/assets/images/teahouse_wudadao_room_1795616617904.jpg';
import salonImg from '@/assets/images/salon_jasmine_scenting_1795616619870.jpg';

export type MediaKey = 'hero' | 'gift' | 'loose' | 'teahouse' | 'salon';

export const MEDIA_MAP: Record<MediaKey, string> = {
  hero: heroImg,
  gift: giftImg,
  loose: looseImg,
  teahouse: teahouseImg,
  salon: salonImg,
};

export function getMediaSrc(key: string | undefined | null): string {
  if (key && key in MEDIA_MAP) {
    return MEDIA_MAP[key as MediaKey];
  }
  return heroImg;
}
