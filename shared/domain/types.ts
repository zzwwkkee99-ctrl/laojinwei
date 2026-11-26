export type UserRole = 'customer' | 'staff' | 'admin';

export type StoreId = 'wudadao' | 'yupinxuan';

export type FulfillmentType = 'express' | 'pickup';

export type ProductCategory = 'classic' | 'gift' | 'portable' | 'collab';

export type CouponType = 'fullcut' | 'discount' | 'shipping' | 'space' | 'experience';

export type OrderType = 'mall_express' | 'mall_pickup' | 'space_booking' | 'activity' | 'points_redeem';

export type OrderStatus =
  | 'pending_pay'
  | 'pending_ship'
  | 'pending_prep'
  | 'ready_pickup'
  | 'shipped'
  | 'verified'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export interface MemberTierDef {
  level: 1 | 2 | 3 | 4;
  name: string;
  minGrowth: number;
  nextGrowth: number;
  discountRate: number; // e.g. 1.0, 0.95, 0.92, 0.88
  discountLabel: string;
  teahouseDiscount: number;
  theme: 'paper' | 'jade' | 'ink' | 'gold';
  unlockedBenefits: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  storeId: StoreId | null;
  growthValue: number;
  level: 1 | 2 | 3 | 4;
  levelName: string;
  points: number; // Can be negative on refund clawback
  principalCents: number; // Real paid stored-value principal
  bonusCents: number; // Promotional bonus stored-value
  noShowCount: number;
  bookingFrozenUntil: string | null;
  isAmbassador: boolean;
  referrerId: string | null;
  referrerLockedUntil: string | null;
  createdAt: string;
}

export interface StoreInfo {
  id: StoreId;
  name: string;
  shortName: string;
  distanceKm: number;
  address: string;
  hours: string;
  phone: string;
  pickupWait: string;
  status: string;
  roomsLeft?: number;
}

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  priceCents: number;
  memberPriceCents: number;
  flashPriceCents: number | null;
  isFlashSale: boolean;
  spec: string;
  badge: string;
  tags: string[];
  salesCount: number;
  flavor: {
    aroma: number;
    mellow: number;
    endurance: number;
    sweetness: number;
  };
  scentCount: string;
  origin: string;
  masterNote: string;
  brewingGuide: string;
  commissionRate: number; // 0 to 0.25
  presaleShipDate: string | null;
  stockWarehouse: number;
  stockWudadao: number;
  stockYupinxuan: number;
  isActive: boolean;
  imageKey: 'gift' | 'loose' | 'hero' | 'salon';
}

export interface CouponTemplate {
  id: string;
  name: string;
  type: CouponType;
  valueCents: number; // For fullcut/space
  discountRate: number | null; // e.g. 0.88 for discount
  minSpendCents: number;
  targetProductId: string | null;
  scopeLabel: string;
  condText: string;
  totalStock: number;
  claimedCount: number;
  validDays: number;
  status: 'active' | 'stopped';
}

export interface UserCoupon {
  id: string;
  templateId: string;
  userId: string;
  name: string;
  type: CouponType;
  valueCents: number;
  discountRate: number | null;
  minSpendCents: number;
  targetProductId: string | null;
  scopeLabel: string;
  condText: string;
  status: 'unused' | 'used' | 'voided' | 'expired';
  expiresAt: string;
}

export interface PricingLineInput {
  productId: string;
  name: string;
  unitPriceCents: number;
  flashPriceCents: number | null;
  isFlashSale: boolean;
  quantity: number;
  commissionRate: number;
}

export interface PricingCouponInput {
  id: string;
  name: string;
  type: CouponType;
  valueCents: number;
  discountRate: number | null;
  minSpendCents: number;
  targetProductId: string | null;
}

export interface PricingInput {
  items: PricingLineInput[];
  memberLevel: 1 | 2 | 3 | 4;
  fulfillment: FulfillmentType;
  selectedMainCoupon: PricingCouponInput | null;
  availableMainCoupons?: PricingCouponInput[];
  useFreeShippingCoupon: boolean;
  usePoints: boolean;
  availablePoints: number;
  freeShippingThresholdCents?: number;
  baseShippingCents?: number;
}

export interface PricingStep {
  step: number;
  label: string;
  deltaCents: number;
  note: string;
}

export interface PricingBreakdown {
  originalSubtotalCents: number;
  flashDiscountCents: number;
  afterFlashCents: number;
  memberDiscountCents: number;
  afterMemberCents: number;
  couponDiscountCents: number;
  appliedCouponId: string | null;
  appliedCouponName: string | null;
  couponRejectReason: string | null;
  recommendedCouponId: string | null;
  recommendedCouponSavingCents: number;
  afterCouponCents: number;
  pointsUsed: number;
  pointsDiscountCents: number;
  maxPointsDiscountCents: number;
  shippingFeeCents: number;
  shippingDiscountCents: number;
  finalPayableCents: number;
  totalSavedCents: number;
  commissionableBaseCents: number;
  floorTriggered: boolean;
  steps: PricingStep[];
}

export interface OrderRecord {
  id: string;
  orderNo: string;
  userId: string;
  userName?: string;
  userPhone?: string;
  orderType: OrderType;
  storeId: StoreId | null;
  status: OrderStatus;
  fulfillment: FulfillmentType | null;
  itemsSummary: string;
  originalCents: number;
  discountCents: number;
  pointsUsed: number;
  shippingCents: number;
  payableCents: number;
  paidCashCents: number;
  paidPrincipalCents: number;
  paidBonusCents: number;
  paymentMethod: 'wechat' | 'stored_value' | 'points' | null;
  verifyCode: string | null;
  trackingNo: string | null;
  shippingAddress: string | null;
  expiresAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  completedAt: string | null;
  refundCents: number;
  createdAt: string;
  pricingSnapshot?: PricingBreakdown | null;
}

export interface TeahouseSpace {
  id: string;
  storeId: StoreId;
  name: string;
  capacity: string;
  depositCents: number;
  feature: string;
  tag: string;
  isRoom: boolean;
}

export interface SpaceSlotState {
  time: string;
  status: 'avail' | 'booked' | 'locked';
  bookingId?: string;
  customerName?: string;
}

export interface SpaceBookingRecord {
  id: string;
  orderId: string;
  storeId: StoreId;
  spaceId: string;
  spaceName: string;
  userId: string;
  userName: string;
  userLevel: number;
  bookDate: string;
  slotTime: string;
  addons: string[];
  depositCents: number;
  addonsCents: number;
  totalCents: number;
  verifyCode: string;
  status: 'booked' | 'verified' | 'cancelled' | 'no_show';
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  category: 'tasting' | 'craft' | 'xiangsheng' | 'solar';
  categoryLabel: string;
  title: string;
  storeId: StoreId;
  placeLabel: string;
  startTime: string;
  seatsTotal: number;
  seatsBooked: number;
  minGroup: number;
  tierGate: 1 | 2 | 3 | 4;
  tierLabel: string;
  feeCents: number;
  pointsCost: number;
  feeText: string;
  description: string;
  status: 'open' | 'confirmed' | 'cancelled_auto';
  userRegistration?: {
    id: string;
    verifyCode: string;
    companions: number;
    status: string;
  } | null;
}

export interface CommissionRecord {
  id: string;
  orderId: string;
  orderNo: string;
  buyerId: string;
  buyerName: string;
  ambassadorId: string;
  ambassadorName: string;
  tier: 1 | 2;
  rate: number;
  baseCents: number;
  amountCents: number;
  status: 'frozen' | 'settled' | 'clawback';
  settleAt: string;
  createdAt: string;
}

export interface SubscriptionMessage {
  id: string;
  userId: string;
  templateType: string;
  title: string;
  content: string;
  targetPath: string;
  isRead: boolean;
  createdAt: string;
}

export interface CmsBanner {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetTab: string;
  imageKey: 'hero' | 'gift' | 'teahouse' | 'salon';
  sortOrder: number;
  isActive: boolean;
}

export interface CmsStory {
  id: string;
  recipeCode: string;
  title: string;
  subtitle: string;
  summary: string;
  scentBadge: string;
  linkedProductId: string;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  detail: string;
  createdAt: string;
}
