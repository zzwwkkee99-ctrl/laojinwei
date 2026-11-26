import type {
  ActivityRecord,
  AuditLogEntry,
  CmsBanner,
  CmsStory,
  CommissionRecord,
  CouponTemplate,
  FulfillmentType,
  OrderRecord,
  PricingBreakdown,
  ProductItem,
  SpaceBookingRecord,
  StoreId,
  StoreInfo,
  SubscriptionMessage,
  UserCoupon,
  UserProfile,
} from '@shared/domain/types';

// Strictly in-memory token store (never persisted to localStorage or sessionStorage)
let wxBearerToken: string | null = null;
let adminBearerToken: string | null = null;

export function setWxToken(token: string | null): void {
  wxBearerToken = token;
}

export function getWxToken(): string | null {
  return wxBearerToken;
}

export function setAdminToken(token: string | null): void {
  adminBearerToken = token;
}

export function getAdminToken(): string | null {
  return adminBearerToken;
}

export function formatYuan(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  scope: 'public' | 'wx' | 'admin' = 'public',
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (scope === 'wx' && wxBearerToken) {
    headers.Authorization = `Bearer ${wxBearerToken}`;
  } else if (scope === 'admin' && adminBearerToken) {
    headers.Authorization = `Bearer ${adminBearerToken}`;
  }

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    throw new Error(String(data.error || `请求失败 (${res.status})`));
  }
  return data as T;
}

// ============================================================================
// Health & Auth APIs
// ============================================================================
export interface HealthSummary {
  ok: boolean;
  database: string;
  usersCount: number;
  productsCount: number;
  ordersCount: number;
  timestamp: string;
}

export const authApi = {
  health: () => requestJson<HealthSummary>('/api/v1/health'),

  sandboxAccounts: () =>
    requestJson<{ accounts: UserProfile[] }>('/api/v1/auth/sandbox-accounts'),

  createWxSession: async (userId: string) => {
    const res = await requestJson<{ token: string; user: UserProfile }>('/api/v1/auth/wx/session', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
    setWxToken(res.token);
    return res;
  },

  adminStatus: () =>
    requestJson<{
      envConfigured: boolean;
      isClaimed: boolean;
      needsSetup: boolean;
      authenticated: boolean;
      adminName: string | null;
    }>('/api/v1/auth/admin/status', {}, 'admin'),

  adminSetup: async (passcode: string) => {
    const res = await requestJson<{ ok: boolean; token: string; adminName: string }>('/api/v1/auth/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
    setAdminToken(res.token);
    return res;
  },

  adminLogin: async (passcode: string) => {
    const res = await requestJson<{ ok: boolean; token: string; adminName: string }>('/api/v1/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
    setAdminToken(res.token);
    return res;
  },

  adminLogout: async () => {
    try {
      await requestJson<{ ok: boolean }>('/api/v1/auth/logout', { method: 'POST' }, 'admin');
    } finally {
      setAdminToken(null);
    }
  },
};

// ============================================================================
// WeChat C-Side Mini Program APIs (/api/v1/wx/*)
// ============================================================================
export interface RechargeTier {
  id: string;
  label: string;
  principalCents: number;
  bonusCents: number;
  giftCouponId: string | null;
}

export interface PointsGift {
  id: string;
  name: string;
  points: number;
  desc: string;
}

export interface WxBootstrapData {
  stores: StoreInfo[];
  banners: CmsBanner[];
  stories: CmsStory[];
  products: ProductItem[];
  rechargeTiers: RechargeTier[];
  pointsGifts: PointsGift[];
}

export interface WxSpaceWithSlots {
  id: string;
  storeId: StoreId;
  name: string;
  capacity: string;
  depositCents: number;
  feature: string;
  tag: string;
  isRoom: boolean;
  slots: Array<{ time: string; status: 'avail' | 'booked' | 'locked'; label: string }>;
}

export interface WxSpacesPayload {
  storeId: StoreId;
  date: string;
  dates: string[];
  addons: Array<{ id: string; label: string; priceCents: number }>;
  spaces: WxSpaceWithSlots[];
}

export interface MemberLedgerEntry {
  id: string;
  userName?: string;
  entryType: string;
  growthDelta: number;
  pointsDelta: number;
  principalDeltaCents: number;
  bonusDeltaCents: number;
  note: string;
  createdAt: string;
}

export interface AmbassadorOverview {
  isAmbassador: boolean;
  user: UserProfile;
  stats: {
    withdrawableCents: number;
    frozenCents: number;
    totalEarnedCents: number;
  };
  clients: Array<{
    id: string;
    name: string;
    tier: number;
    lockLabel: string;
    orderCount: number;
    contribCents: number;
    isAmbassador: boolean;
  }>;
  commissions: Array<{
    id: string;
    orderNo: string;
    buyerName: string;
    tier: number;
    rate: number;
    baseCents: number;
    amountCents: number;
    status: 'frozen' | 'settled' | 'clawback';
    settleAt: string;
    createdAt: string;
  }>;
  withdrawals: Array<{
    id: string;
    amountCents: number;
    status: string;
    createdAt: string;
    processedAt: string | null;
  }>;
}

export const wxApi = {
  bootstrap: () => requestJson<WxBootstrapData>('/api/v1/wx/bootstrap', {}, 'wx'),

  pricingPreview: (payload: {
    items: Array<{ productId: string; quantity: number }>;
    fulfillment: FulfillmentType;
    mainCouponId?: string | null;
    useFreeShippingCoupon?: boolean;
    usePoints?: boolean;
    overrideLevel?: 1 | 2 | 3 | 4;
    overrideCouponId?: string | null;
    overridePoints?: number;
  }) =>
    requestJson<{ breakdown: PricingBreakdown }>(
      '/api/v1/wx/pricing/preview',
      { method: 'POST', body: JSON.stringify(payload) },
      'wx',
    ),

  createOrder: (payload: {
    items: Array<{ productId: string; quantity: number }>;
    fulfillment: FulfillmentType;
    storeId?: StoreId | null;
    mainCouponId?: string | null;
    shippingCouponId?: string | null;
    usePoints?: boolean;
    shippingAddress?: string;
  }) =>
    requestJson<{
      orderId: string;
      orderNo: string;
      verifyCode: string | null;
      pricing: PricingBreakdown;
      expiresAt: string;
    }>('/api/v1/wx/orders', { method: 'POST', body: JSON.stringify(payload) }, 'wx'),

  payOrder: (orderId: string, paymentMethod: 'wechat' | 'stored_value') =>
    requestJson<{
      status: string;
      verifyCode: string | null;
      paidCashCents: number;
      paidPrincipalCents: number;
      paidBonusCents: number;
    }>(
      `/api/v1/wx/orders/${orderId}/pay`,
      { method: 'POST', body: JSON.stringify({ paymentMethod }) },
      'wx',
    ),

  confirmReceipt: (orderId: string) =>
    requestJson<{ ok: boolean; growthDelta: number; pointsDelta: number }>(
      `/api/v1/wx/orders/${orderId}/confirm-receipt`,
      { method: 'POST' },
      'wx',
    ),

  refundOrder: (orderId: string) =>
    requestJson<{ ok: boolean; refundedCents: number; restoredPoints: number }>(
      `/api/v1/wx/orders/${orderId}/refund`,
      { method: 'POST' },
      'wx',
    ),

  listOrders: () => requestJson<{ orders: OrderRecord[] }>('/api/v1/wx/orders', {}, 'wx'),

  listSpaces: (storeId: StoreId, date?: string) => {
    const q = new URLSearchParams({ storeId });
    if (date) q.set('date', date);
    return requestJson<WxSpacesPayload>(`/api/v1/wx/spaces?${q.toString()}`, {}, 'wx');
  },

  createBooking: (payload: {
    storeId: StoreId;
    spaceId: string;
    bookDate: string;
    slotTime: string;
    addonIds?: string[];
    useSpaceCouponId?: string | null;
    paymentMethod?: 'wechat' | 'stored_value';
  }) =>
    requestJson<{
      bookingId: string;
      orderId: string;
      orderNo: string;
      verifyCode: string;
      totalCents: number;
      summary: string;
    }>('/api/v1/wx/bookings', { method: 'POST', body: JSON.stringify(payload) }, 'wx'),

  cancelBooking: (bookingId: string, simulateLateWithin2h = false) =>
    requestJson<{ ok: boolean; refundCents: number; penaltyCents: number; ruleApplied: string }>(
      `/api/v1/wx/bookings/${bookingId}/cancel`,
      { method: 'POST', body: JSON.stringify({ simulateLateWithin2h }) },
      'wx',
    ),

  listBookings: () => requestJson<{ bookings: SpaceBookingRecord[] }>('/api/v1/wx/bookings', {}, 'wx'),

  listActivities: () => requestJson<{ activities: ActivityRecord[] }>('/api/v1/wx/activities', {}, 'wx'),

  registerActivity: (activityId: string, payload: { attendeeName: string; attendeePhone: string; companions: number }) =>
    requestJson<{ regId: string; orderId: string; verifyCode: string; totalFee: number; totalPoints: number }>(
      `/api/v1/wx/activities/${activityId}/register`,
      { method: 'POST', body: JSON.stringify(payload) },
      'wx',
    ),

  memberProfile: () =>
    requestJson<{
      user: UserProfile;
      rechargeTiers: RechargeTier[];
      pointsGifts: PointsGift[];
      ledger: MemberLedgerEntry[];
    }>('/api/v1/wx/member/profile', {}, 'wx'),

  recharge: (tierId: string) =>
    requestJson<{ ok: boolean; user: UserProfile; giftCouponName: string | null }>(
      '/api/v1/wx/member/recharge',
      { method: 'POST', body: JSON.stringify({ tierId }) },
      'wx',
    ),

  redeemGift: (giftId: string, storeId: StoreId = 'wudadao') =>
    requestJson<{ ok: boolean; verifyCode: string; orderNo: string; user: UserProfile }>(
      '/api/v1/wx/member/redeem',
      { method: 'POST', body: JSON.stringify({ giftId, storeId }) },
      'wx',
    ),

  listCoupons: () =>
    requestJson<{ templates: CouponTemplate[]; myCoupons: UserCoupon[] }>('/api/v1/wx/coupons', {}, 'wx'),

  claimCoupon: (templateId: string) =>
    requestJson<{ id: string; templateId: string; name: string }>(
      `/api/v1/wx/coupons/${templateId}/claim`,
      { method: 'POST' },
      'wx',
    ),

  ambassadorOverview: () => requestJson<AmbassadorOverview>('/api/v1/wx/ambassador/overview', {}, 'wx'),

  joinAmbassador: (agreed: boolean) =>
    requestJson<{ ok: boolean; user: UserProfile }>(
      '/api/v1/wx/ambassador/join',
      { method: 'POST', body: JSON.stringify({ agreed }) },
      'wx',
    ),

  bindReferrer: (scene: string) =>
    requestJson<{ bound: boolean; message: string; productId?: string }>(
      '/api/v1/wx/ambassador/bind-referrer',
      { method: 'POST', body: JSON.stringify({ scene }) },
      'wx',
    ),

  withdrawCommission: (amountCents: number) =>
    requestJson<{ id: string; amountCents: number; status: string }>(
      '/api/v1/wx/ambassador/withdraw',
      { method: 'POST', body: JSON.stringify({ amountCents }) },
      'wx',
    ),

  listMessages: () => requestJson<{ messages: SubscriptionMessage[] }>('/api/v1/wx/messages', {}, 'wx'),

  markMessagesRead: () =>
    requestJson<{ ok: boolean }>('/api/v1/wx/messages/read-all', { method: 'POST' }, 'wx'),
};

// ============================================================================
// Store Staff Verification Workbench APIs (/api/v1/staff/*)
// ============================================================================
export interface StaffQueuesPayload {
  store: { id: StoreId; name: string; shortName: string; address: string };
  queues: {
    pickup: Array<{
      id: string;
      orderNo: string;
      verifyCode: string;
      status: string;
      userName: string;
      userPhone: string;
      itemsSummary: string;
      payableCents: number;
      createdAt: string;
    }>;
    booking: Array<{
      id: string;
      orderId: string;
      verifyCode: string;
      spaceName: string;
      bookDate: string;
      slotTime: string;
      addons: string[];
      userName: string;
      userPhone: string;
      totalCents: number;
      createdAt: string;
    }>;
    activity: Array<{
      id: string;
      orderId: string;
      verifyCode: string;
      activityTitle: string;
      startTime: string;
      attendeeName: string;
      attendeePhone: string;
      companions: number;
      payableCents: number;
    }>;
  };
  verifiedToday: Array<{
    id: string;
    orderNo: string;
    orderType: string;
    verifyCode: string;
    userName: string;
    itemsSummary: string;
    payableCents: number;
    verifiedAt: string;
    verifiedBy: string;
  }>;
}

export const staffApi = {
  queues: () => requestJson<StaffQueuesPayload>('/api/v1/staff/queues', {}, 'wx'),

  markPickupReady: (orderId: string) =>
    requestJson<{ ok: boolean; status: string }>(`/api/v1/staff/pickup/${orderId}/ready`, { method: 'POST' }, 'wx'),

  verifyCode: (code: string) =>
    requestJson<{
      ok: boolean;
      orderId: string;
      orderNo: string;
      orderType: string;
      itemsSummary: string;
      growthDelta: number;
      pointsDelta: number;
      careCouponGranted: boolean;
    }>('/api/v1/staff/verify', { method: 'POST', body: JSON.stringify({ code }) }, 'wx'),

  markNoShow: (bookingId: string) =>
    requestJson<{ ok: boolean; nextNoShows: number; triggeredFreeze: boolean; frozenUntilIso: string | null }>(
      `/api/v1/staff/bookings/${bookingId}/no-show`,
      { method: 'POST' },
      'wx',
    ),
};

// ============================================================================
// HQ Web Admin & Operations Console APIs (/api/v1/admin/*)
// ============================================================================
export interface AdminDashboardPayload {
  kpis: {
    totalGmvCents: number;
    validOrderCount: number;
    pickupRatio: number;
    occupancyRate: number;
    subsidyRate: number;
    subsidyAlert: boolean;
    storedValuePenetration: number;
    pendingPayCount: number;
    pendingShipCount: number;
    pendingWithdrawCount: number;
  };
  tierDist: Array<{ level: string; count: number }>;
  channelMix: Array<{ name: string; amountYuan: number }>;
  topProducts: Array<{
    id: string;
    name: string;
    categoryLabel: string;
    salesCount: number;
    stockWarehouse: number;
    stockWudadao: number;
    stockYupinxuan: number;
  }>;
}

export const adminApi = {
  dashboard: () => requestJson<AdminDashboardPayload>('/api/v1/admin/dashboard', {}, 'admin'),

  products: () => requestJson<{ products: ProductItem[] }>('/api/v1/admin/products', {}, 'admin'),

  updateProduct: (
    id: string,
    payload: Partial<{
      priceCents: number;
      flashPriceCents: number | null;
      isFlashSale: boolean;
      commissionRate: number;
      presaleShipDate: string | null;
      stockWarehouse: number;
      stockWudadao: number;
      stockYupinxuan: number;
      isActive: boolean;
    }>,
  ) =>
    requestJson<{ ok: boolean; product: ProductItem }>(
      `/api/v1/admin/products/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      'admin',
    ),

  orders: () => requestJson<{ orders: OrderRecord[] }>('/api/v1/admin/orders', {}, 'admin'),

  shipOrder: (orderId: string, trackingNo: string) =>
    requestJson<{ ok: boolean; trackingNo: string }>(
      `/api/v1/admin/orders/${orderId}/ship`,
      { method: 'POST', body: JSON.stringify({ trackingNo }) },
      'admin',
    ),

  releaseExpiredLocks: (forceAll = false) =>
    requestJson<{ ok: boolean; releasedCount: number }>(
      '/api/v1/admin/maintenance/release-expired',
      { method: 'POST', body: JSON.stringify({ forceAll }) },
      'admin',
    ),

  spacesOverview: () =>
    requestJson<{
      spaces: Array<Record<string, unknown>>;
      locks: Array<Record<string, unknown>>;
      bookings: Array<{
        id: string;
        orderId: string;
        storeId: StoreId;
        spaceId: string;
        spaceName: string;
        userName: string;
        userPhone: string;
        bookDate: string;
        slotTime: string;
        addons: string[];
        totalCents: number;
        verifyCode: string;
        status: string;
        createdAt: string;
      }>;
    }>('/api/v1/admin/spaces/overview', {}, 'admin'),

  toggleSpaceLock: (payload: {
    storeId: StoreId;
    spaceId: string;
    bookDate: string;
    slotTime: string;
    reason?: string;
    unlock?: boolean;
  }) =>
    requestJson<{ ok: boolean }>(
      '/api/v1/admin/spaces/lock',
      { method: 'POST', body: JSON.stringify(payload) },
      'admin',
    ),

  overrideBookingRefund: (bookingId: string, reason: string) =>
    requestJson<{ ok: boolean }>(
      `/api/v1/admin/spaces/bookings/${bookingId}/override-refund`,
      { method: 'POST', body: JSON.stringify({ reason }) },
      'admin',
    ),

  activities: () =>
    requestJson<{
      activities: Array<{
        id: string;
        categoryLabel: string;
        title: string;
        storeId: StoreId;
        placeLabel: string;
        startTime: string;
        seatsTotal: number;
        seatsBooked: number;
        minGroup: number;
        tierLabel: string;
        feeText: string;
        status: string;
      }>;
    }>('/api/v1/admin/activities', {}, 'admin'),

  confirmActivityGroup: (id: string) =>
    requestJson<{ ok: boolean; notified: number }>(
      `/api/v1/admin/activities/${id}/confirm-group`,
      { method: 'POST' },
      'admin',
    ),

  checkActivityGroup: (id: string) =>
    requestJson<{ ok: boolean; outcome: string; message: string; refundedUsers?: number }>(
      `/api/v1/admin/activities/${id}/check-group`,
      { method: 'POST' },
      'admin',
    ),

  members: () =>
    requestJson<{ members: UserProfile[]; ledger: MemberLedgerEntry[] }>('/api/v1/admin/members', {}, 'admin'),

  waiveNoShow: (userId: string) =>
    requestJson<{ ok: boolean }>(`/api/v1/admin/members/${userId}/waive-noshow`, { method: 'POST' }, 'admin'),

  coupons: () =>
    requestJson<{ coupons: Array<CouponTemplate & { unusedHolders: number }> }>(
      '/api/v1/admin/coupons',
      {},
      'admin',
    ),

  createCoupon: (payload: {
    name: string;
    type: string;
    valueCents: number;
    discountRate: number | null;
    minSpendCents: number;
    scopeLabel: string;
    condText: string;
    totalStock: number;
  }) =>
    requestJson<{ ok: boolean; id: string }>(
      '/api/v1/admin/coupons',
      { method: 'POST', body: JSON.stringify(payload) },
      'admin',
    ),

  circuitBreakCoupon: (id: string, payload: { voidUnused?: boolean; resume?: boolean }) =>
    requestJson<{ ok: boolean; status: string; voidedCount: number }>(
      `/api/v1/admin/coupons/${id}/circuit-break`,
      { method: 'POST', body: JSON.stringify(payload) },
      'admin',
    ),

  distribution: () =>
    requestJson<{
      commissions: CommissionRecord[];
      withdrawals: Array<{
        id: string;
        ambassadorName: string;
        amountCents: number;
        status: string;
        createdAt: string;
        processedAt: string | null;
      }>;
    }>('/api/v1/admin/distribution', {}, 'admin'),

  settleDueCommissions: (forceAll = false) =>
    requestJson<{ ok: boolean; settledCount: number }>(
      '/api/v1/admin/distribution/settle-due',
      { method: 'POST', body: JSON.stringify({ forceAll }) },
      'admin',
    ),

  approveWithdrawal: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/v1/admin/distribution/withdrawals/${id}/approve`,
      { method: 'POST' },
      'admin',
    ),

  cms: () =>
    requestJson<{
      banners: Array<Record<string, unknown>>;
      stories: Array<Record<string, unknown>>;
    }>('/api/v1/admin/cms', {}, 'admin'),

  updateBanner: (
    id: string,
    payload: {
      kicker: string;
      title: string;
      subtitle: string;
      ctaLabel: string;
      targetTab: string;
      isActive: boolean;
    },
  ) =>
    requestJson<{ ok: boolean }>(
      `/api/v1/admin/cms/banners/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'admin',
    ),

  createStory: (payload: {
    recipeCode: string;
    title: string;
    subtitle: string;
    summary: string;
    scentBadge: string;
    linkedProductId: string;
  }) =>
    requestJson<{ ok: boolean; id: string }>(
      '/api/v1/admin/cms/stories',
      { method: 'POST', body: JSON.stringify(payload) },
      'admin',
    ),

  auditLogs: () => requestJson<{ logs: AuditLogEntry[] }>('/api/v1/admin/audit-logs', {}, 'admin'),
};
