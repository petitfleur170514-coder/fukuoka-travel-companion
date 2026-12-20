import React, { useMemo, useState } from 'react';
import { Tag, ExternalLink, AlertTriangle, MapPin, Sparkles } from 'lucide-react';
import type { LanguageMode, ShoppingCoupon } from '../../types';
import { getLocalized, t } from '../../logic/i18n';

interface ShoppingCouponsSectionProps {
  coupons: ShoppingCoupon[];
  lang: LanguageMode;
}

const CAT_LABELS: Record<
  'all' | ShoppingCoupon['category'],
  { en: string; zh: string; badge: string }
> = {
  all: { en: 'All Coupons', zh: '全部優惠', badge: 'bg-slate-900 text-white' },
  drugstore: { en: 'Donki & Drugstores', zh: '唐吉訶德・藥妝', badge: 'bg-rose-600 text-white' },
  electronics: { en: 'Electronics', zh: '家電電器', badge: 'bg-blue-700 text-white' },
  department: { en: 'Malls & Dept Stores', zh: '百貨商場', badge: 'bg-indigo-700 text-white' },
  airport: { en: 'FUK Airport Duty-Free', zh: '福岡機場免稅', badge: 'bg-emerald-700 text-white' },
  'card-perk': { en: 'Credit Card Perks', zh: '信用卡優惠', badge: 'bg-amber-600 text-white' },
};

export const ShoppingCouponsSection: React.FC<ShoppingCouponsSectionProps> = ({
  coupons,
  lang,
}) => {
  const [catFilter, setCatFilter] = useState<'all' | ShoppingCoupon['category']>('all');

  const filtered = useMemo(
    () => (catFilter === 'all' ? coupons : coupons.filter((c) => c.category === catFilter)),
    [coupons, catFilter]
  );

  if (coupons.length === 0) return null;

  return (
    <section className="rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/40 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
            <Tag className="h-3 w-3" />
            2026–2027 SHOPPING COUPONS & PERKS
          </span>
          <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900">
            {t(
              'Fukuoka Store Coupons, Barcodes & Credit Card Discounts',
              '福岡必備購物優惠券、折扣條碼與信用卡優惠總整理',
              lang
            )}
          </h3>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'drugstore', 'electronics', 'department', 'airport'] as const).map((cat) => {
            const active = catFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-rose-400'
                }`}
              >
                {t(CAT_LABELS[cat].en, CAT_LABELS[cat].zh, lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crucial Post-Nov 2026 Tax-Free + Store Coupon Stacking Rule */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed flex items-start gap-2">
        <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <strong>
            {t(
              'Post-Nov 2026 Rule + Coupon Stacking Tip:',
              '2026/11 新制退稅 × 優惠券疊加重點：',
              lang
            )}
          </strong>{' '}
          {t(
            'Even under Japan’s Nov 2026 airport tax-refund system, store tourist coupons (3%–7% OFF) STILL deduct instantly at checkout! Order at cashier: (1) Scan coupon barcode → (2) Show original passport to register tax-free → (3) Pool purchases with all 3 friends to hit ¥30,000 / ¥50,000 tiers for max 7% OFF!',
            '即使 2026/11 起免稅 10% 改於機場出境後退款，但「商店優惠券（3%～7% OFF）」依然在結帳當下直接現折！結帳口訣：① 先刷優惠券條碼 → ② 出示護照正本登錄免稅 → ③ 三位旅伴湊單滿 ¥30,000／¥50,000 直接衝最高 7% 折扣！',
            lang
          )}
        </p>
      </div>

      {/* Coupons Grid */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((coupon) => {
          const catMeta = CAT_LABELS[coupon.category];
          return (
            <div
              key={coupon.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3 text-xs"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${catMeta.badge}`}
                  >
                    {t(catMeta.en, catMeta.zh, lang)}
                  </span>
                  <span className="rounded-full bg-rose-100 border border-rose-200 px-2.5 py-0.5 text-[10px] font-black text-rose-800">
                    {getLocalized(coupon.discountBadge, lang)}
                  </span>
                </div>

                <h4 className="text-sm font-extrabold text-slate-900">
                  {getLocalized(coupon.storeName, lang)}
                </h4>

                <p className="text-slate-700 font-semibold leading-relaxed">
                  💰 {getLocalized(coupon.tiers, lang)}
                </p>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  <strong>{t('How to use:', '使用方式：', lang)}</strong>{' '}
                  {getLocalized(coupon.howToUse, lang)}
                </p>

                <p className="text-[11px] text-slate-500 flex items-start gap-1">
                  <MapPin className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
                  <span>{getLocalized(coupon.fukuokaLocations, lang)}</span>
                </p>

                {coupon.caution && (
                  <p className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-800 flex items-start gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{getLocalized(coupon.caution, lang)}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <span className="text-[10px] text-slate-400">
                  {t('Verify live ·', '以現場為準 ·', lang)} {coupon.lastVerifiedAt}
                </span>
                <a
                  href={coupon.couponUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-rose-600 transition"
                >
                  {getLocalized(coupon.couponLinkLabel, lang)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
