import { authApi } from './api';
import type { StoreId, UserProfile } from '@shared/domain/types';

export interface WxBridgeEvent {
  id: string;
  api: string;
  summary: string;
  timestamp: string;
}

type BridgeListener = (events: WxBridgeEvent[]) => void;

const bridgeEvents: WxBridgeEvent[] = [];
const listeners = new Set<BridgeListener>();

function recordEvent(api: string, summary: string) {
  bridgeEvents.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    api,
    summary,
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
  });
  if (bridgeEvents.length > 18) bridgeEvents.pop();
  listeners.forEach((fn) => fn([...bridgeEvents]));
}

export function subscribeBridgeEvents(fn: BridgeListener): () => void {
  listeners.add(fn);
  fn([...bridgeEvents]);
  return () => listeners.delete(fn);
}

/**
 * WeChat Mini Program Bridge Layer (`wx.*` abstraction).
 * Runs in browser sandbox mode today and can be swapped directly for native `wx.*` calls in Taro/uni-app.
 */
export const wxBridge = {
  async login(userId: string): Promise<UserProfile> {
    const res = await authApi.createWxSession(userId);
    recordEvent('wx.login', `鉴权切换为「${res.user.name}」(${res.user.role === 'staff' ? '门店核销员' : `Lv.${res.user.level}`})`);
    return res.user;
  },

  async requestPayment(amountCents: number, channel: 'wechat' | 'stored_value'): Promise<{ ok: true }> {
    recordEvent(
      'wx.requestPayment',
      channel === 'wechat'
        ? `微信支付收银台确认扣款 ¥${(amountCents / 100).toFixed(2)}`
        : `老津衛储值账户扣款 ¥${(amountCents / 100).toFixed(2)}`,
    );
    return { ok: true };
  },

  scanCode(code: string): string {
    recordEvent('wx.scanCode', `模拟调起扫一扫读取 6 位核销码 ${code}`);
    return code;
  },

  getLocation(preferStore: StoreId): { storeId: StoreId; label: string } {
    const label = preferStore === 'wudadao' ? '和平区五大道商圈 · 距五大道茶社 0.8 km' : '南开区海河畔 · 距御品轩旗舰馆 1.1 km';
    recordEvent('wx.getLocation', `LBS 定位更新：${label}`);
    return { storeId: preferStore, label };
  },

  shareSunCode(ambassadorId: string, productId: string): string {
    const scene = `u=${ambassadorId}&p=${productId}`;
    recordEvent('wx.getUnlimitedQRCode', `生成合规太阳码参数 scene="${scene}"`);
    return scene;
  },

  requestSubscribeMessage(templateNames: string[]): void {
    recordEvent('wx.requestSubscribeMessage', `已授权订阅消息模板：${templateNames.join('、')}`);
  },
};
