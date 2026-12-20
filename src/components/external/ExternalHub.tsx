import React, { useMemo, useState } from 'react';
import {
  Globe,
  ExternalLink,
  ClipboardPaste,
  Ticket,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  AppDataset,
  ExternalItem,
  ExternalItemStatus,
  LanguageMode,
} from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import { externalSourceService } from '../../services/externalSourceService';
import { SampleBadge } from '../common/SampleBadge';
import { ShoppingCouponsSection } from './ShoppingCouponsSection';

interface ExternalHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onOpenQuickCapture: () => void;
  onUpdateExternalItem: (item: ExternalItem) => void;
  onDeleteExternalItem: (id: string) => void;
}

export const ExternalHub: React.FC<ExternalHubProps> = ({
  dataset,
  lang,
  onOpenQuickCapture,
  onUpdateExternalItem,
  onDeleteExternalItem,
}) => {
  const [launcherQuery, setLauncherQuery] = useState('Fukuoka Dazaifu Yufuin');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ExternalItemStatus>('all');

  const filteredItems = useMemo(() => {
    return dataset.externalItems.filter((it) => {
      if (sourceFilter !== 'all' && it.source.providerId !== sourceFilter) return false;
      if (statusFilter !== 'all' && it.status !== statusFilter) return false;
      return true;
    });
  }, [dataset.externalItems, sourceFilter, statusFilter]);

  const cycleStatus = (item: ExternalItem) => {
    const next: ExternalItemStatus =
      item.status === 'wishlist' ? 'booked' : item.status === 'booked' ? 'used' : 'wishlist';
    onUpdateExternalItem({ ...item, status: next });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-700 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <Globe className="h-3.5 w-3.5" />
            MODULE F · CHICTRIP · KLOOK · KKDAY · HOTELS
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t('External Travel & Booking Platform Hub', '外部旅遊與訂房平台整合中心', lang)}
          </h2>
        </div>

        <button
          onClick={onOpenQuickCapture}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-600 transition"
        >
          <ClipboardPaste className="h-4 w-4" />
          {t('Quick Capture / Paste Link', '快速擷取／貼上連結匯入', lang)}
        </button>
      </div>

      {/* Verified Fukuoka Shopping Coupons & Discount Perks */}
      {dataset.guides.shoppingCoupons && dataset.guides.shoppingCoupons.length > 0 && (
        <ShoppingCouponsSection coupons={dataset.guides.shoppingCoupons} lang={lang} />
      )}

      {/* Contextual Platform Launchers */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {t('Configurable Platform Launchers (providers.json)', '跨平台快速搜尋啟動器（由 providers.json 驅動）', lang)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              {t(
                'Links open cleanly in a new tab. Always verify live prices, availability, and cancellation rules on the source platform.',
                '連結將於新分頁開啟，無爬蟲風險；下訂前請於原平台核對最新價格、名額與取消政策。',
                lang
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <input
            value={launcherQuery}
            onChange={(e) => setLauncherQuery(e.target.value)}
            placeholder={t('Search keyword (e.g., Yufuin, JR Kyushu Pass, Hakata hotel)...', '輸入想查的關鍵字（如：由布院、JR九州周遊券、博多飯店）...', lang)}
            className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium focus:border-orange-500 focus:outline-none"
          />
          {['福岡機場巴士', 'JR九州周遊券', '太宰府 柳川', '由布院 一日遊', 'Hakata Hotel'].map(
            (chip) => (
              <button
                key={chip}
                onClick={() => setLauncherQuery(chip)}
                className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-orange-100 hover:text-orange-800"
              >
                {chip}
              </button>
            )
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {dataset.providers.map((provider) => {
            const url = externalSourceService.buildSearchUrl(
              dataset.providers,
              provider.id,
              launcherQuery
            );
            return (
              <a
                key={provider.id}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:border-slate-900 hover:bg-white transition flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-md px-2 py-0.5 text-xs font-extrabold text-white"
                    style={{ backgroundColor: provider.badgeColor }}
                  >
                    {getLocalized(provider.name, lang)}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-900" />
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {getLocalized(provider.description, lang)}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Activity, Pass & Booking Tracker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Ticket className="h-5 w-5 text-orange-600" />
              {t('Activity, Pass, eSIM & Tour Tracker', '票券、周遊券、eSIM 與一日遊追蹤清單', lang)} (
              {filteredItems.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <SampleBadge lang={lang} />
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 font-semibold"
            >
              <option value="all">{t('All Sources', '全部來源', lang)}</option>
              <option value="chictrip">ChicTrip 去趣</option>
              <option value="klook">Klook</option>
              <option value="kkday">KKday</option>
              <option value="official">Official</option>
              <option value="manual">My Notes</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="rounded-xl border border-slate-300 px-3 py-1.5 font-semibold"
            >
              <option value="all">{t('All Statuses', '全部狀態', lang)}</option>
              <option value="wishlist">{t('Wishlist / Ideas', '口袋名單', lang)}</option>
              <option value="booked">{t('Confirmed / Booked', '已預訂', lang)}</option>
              <option value="used">{t('Used', '已使用', lang)}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filteredItems.map((item) => {
            const provider = dataset.providers.find((p) => p.id === item.source.providerId);
            const linkedDay = dataset.itinerary.days.find((d) => d.id === item.linkedDayId);
            const outUrl =
              item.source.url ||
              externalSourceService.buildSearchUrl(
                dataset.providers,
                item.source.providerId,
                item.title.en
              );

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 text-xs"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: provider?.badgeColor ?? '#475569' }}
                      >
                        {provider ? provider.name.en : item.source.providerId}
                      </span>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {item.itemType}
                      </span>
                      {linkedDay && (
                        <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          Day {linkedDay.dayNumber}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => cycleStatus(item)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase transition ${
                        item.status === 'booked'
                          ? 'bg-emerald-600 text-white'
                          : item.status === 'used'
                            ? 'bg-slate-600 text-white'
                            : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                      }`}
                      title="Click to cycle status: wishlist → booked → used"
                    >
                      {item.status === 'booked' && <CheckCircle2 className="h-3 w-3" />}
                      {item.status}
                    </button>
                  </div>

                  <h4 className="text-sm font-extrabold text-slate-900">
                    {getLocalized(item.title, lang)}
                  </h4>

                  {item.pricePlaceholder && (
                    <p className="font-bold text-orange-700">
                      {getLocalized(item.pricePlaceholder, lang)}
                    </p>
                  )}

                  {item.meetingPoint && (
                    <p className="text-slate-700">
                      <strong>{t('Meeting / Redemption:', '集合／兌換地點：', lang)}</strong>{' '}
                      {getLocalized(item.meetingPoint, lang)}
                    </p>
                  )}

                  {item.notes && (
                    <p className="text-slate-600">{getLocalized(item.notes, lang)}</p>
                  )}

                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                    {item.confirmationCode && (
                      <span className="font-mono font-bold text-slate-800">
                        Ref: {item.confirmationCode}
                      </span>
                    )}
                    {item.cancellationDeadline && (
                      <span>
                        {t('Cancel by:', '免費取消：', lang)} {item.cancellationDeadline}
                      </span>
                    )}
                    {item.source.lastVerifiedAt && (
                      <span>
                        {t('Verified:', '核對日：', lang)} {item.source.lastVerifiedAt}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                  <a
                    href={outUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-slate-800 hover:text-orange-600"
                  >
                    {t('Open on Source Site', '前往原平台核對／預訂', lang)}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    onClick={() => onDeleteExternalItem(item.id)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
