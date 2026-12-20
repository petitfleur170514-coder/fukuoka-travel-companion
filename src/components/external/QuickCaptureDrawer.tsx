import React, { useState } from 'react';
import { ClipboardPaste, Sparkles, X, Check } from 'lucide-react';
import type {
  AppDataset,
  ExternalItem,
  Hotel,
  LanguageMode,
  NeighborhoodId,
  Place,
  PlaceCategory,
} from '../../types';
import { externalSourceService } from '../../services/externalSourceService';
import { t } from '../../logic/i18n';

interface QuickCaptureDrawerProps {
  open: boolean;
  dataset: AppDataset;
  lang: LanguageMode;
  onClose: () => void;
  onSavePlace: (place: Place, alsoAddToDayId?: string) => void;
  onSaveHotel: (hotel: Hotel) => void;
  onSaveExternal: (item: ExternalItem, alsoAddToDayId?: string) => void;
}

export const QuickCaptureDrawer: React.FC<QuickCaptureDrawerProps> = ({
  open,
  dataset,
  lang,
  onClose,
  onSavePlace,
  onSaveHotel,
  onSaveExternal,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [targetType, setTargetType] = useState<'place' | 'hotel' | 'external' | 'itinerary'>(
    'place'
  );
  const [providerId, setProviderId] = useState('manual');
  const [url, setUrl] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleZh, setTitleZh] = useState('');
  const [titleJa, setTitleJa] = useState('');
  const [neighborhood, setNeighborhood] = useState<NeighborhoodId>('hakata');
  const [stationId, setStationId] = useState('st-hakata');
  const [category, setCategory] = useState<PlaceCategory>('landmark');
  const [dayId, setDayId] = useState(dataset.itinerary.days[0]?.id || 'day-1');
  const [notes, setNotes] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const handleAnalyze = (text = rawInput) => {
    const parsed = externalSourceService.parsePastedSnippet(
      text,
      dataset.providers,
      dataset.stations
    );
    setProviderId(parsed.providerId);
    setUrl(parsed.detectedUrl ?? '');
    setTitleEn(parsed.suggestedTitleEn);
    setTitleZh(parsed.suggestedTitleZh);
    setNeighborhood(parsed.suggestedNeighborhood);
    setStationId(parsed.suggestedStationId);
    setCategory(parsed.suggestedCategory);
    setTargetType(parsed.suggestedTargetType);
    if (parsed.notes) setNotes(parsed.notes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEn = titleEn.trim() || titleZh.trim() || 'Saved Fukuoka Item';
    const cleanZh = titleZh.trim() || cleanEn;
    const station = dataset.stations.find((s) => s.id === stationId);
    const coords = station?.coords ?? { lat: 33.5902, lng: 130.4207 };
    const today = new Date().toISOString().slice(0, 10);

    if (targetType === 'hotel') {
      const hotelNeighborhood: 'hakata' | 'nakasu' | 'tenjin' =
        neighborhood === 'nakasu' || neighborhood === 'tenjin' ? neighborhood : 'hakata';
      const newHotel: Hotel = {
        id: `hotel-qc-${Date.now()}`,
        name: { en: cleanEn, zh: cleanZh, ja: titleJa.trim() || cleanEn },
        address: {
          en: `${hotelNeighborhood.toUpperCase()}, Fukuoka, Japan`,
          zh: `福岡市 ${hotelNeighborhood}`,
          ja: titleJa.trim() ? `${titleJa.trim()}（住所を追記してください）` : '福岡県福岡市',
        },
        neighborhood: hotelNeighborhood,
        budgetTier: 'mid-range',
        priceRangePlaceholder: {
          en: 'Verify live rate on source platform',
          zh: '請於原平台核對最新房價',
        },
        travelerProfiles: ['couple', 'solo'],
        perks: ['luggage-friendly'],
        nearestStationId: stationId,
        recommendedExit: 'Main Exit',
        walkMinutes: 5,
        typicalRoomSizeSqm: 20,
        checkInTime: '15:00',
        checkOutTime: '11:00',
        maxGuestsNote: {
          en: 'Captured via Quick Capture — verify room size & bed details.',
          zh: '透過快速擷取匯入 — 下訂前請核對房型與床寬。',
        },
        highlights: {
          en: notes || 'Imported from external hotel link.',
          zh: notes || '從外部訂房連結匯入之候選飯店。',
        },
        pros: [{ en: 'Added from personal research', zh: '自行蒐集之口袋名單' }],
        caveats: [{ en: 'Verify live tax-inclusive total', zh: '請確認最終含稅總價' }],
        coords,
        platformUrls: url ? { [providerId]: url } : {},
        sources: [{ providerId, url: url || undefined, lastVerifiedAt: today }],
        isSample: false,
        lastVerifiedAt: today,
      };
      onSaveHotel(newHotel);
    } else if (targetType === 'external') {
      const newExt: ExternalItem = {
        id: `ext-qc-${Date.now()}`,
        title: { en: cleanEn, zh: cleanZh },
        itemType: 'tour',
        status: 'wishlist',
        source: { providerId, url: url || undefined, lastVerifiedAt: today },
        neighborhood,
        linkedDayId: dayId,
        notes: notes ? { en: notes, zh: notes } : undefined,
        isSample: false,
      };
      onSaveExternal(newExt);
    } else {
      const newPlace: Place = {
        id: `place-qc-${Date.now()}`,
        name: { en: cleanEn, zh: cleanZh, ja: titleJa.trim() || undefined },
        description: {
          en: notes || 'Captured via Quick Capture — verify hours & details.',
          zh: notes || '透過快速擷取匯入之景點 — 請核對最新營業時間。',
        },
        address: {
          en: 'Fukuoka, Japan',
          zh: '日本福岡市',
          ja: titleJa.trim() || undefined,
        },
        category,
        neighborhood,
        nearestStationId: stationId,
        walkMinutes: 5,
        estimatedDurationMin: 75,
        priceTier: '$$',
        openingHours: {
          open: '10:00',
          close: '20:00',
          text: { en: '10:00–20:00 (Verify live)', zh: '10:00–20:00（請核對最新時間）' },
        },
        closedDays: [],
        reservationRequired: false,
        tags: [],
        coords,
        source: { providerId, url: url || undefined, lastVerifiedAt: today },
        isSample: false,
      };
      onSavePlace(newPlace, targetType === 'itinerary' ? dayId : undefined);
    }

    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      setRawInput('');
      setTitleEn('');
      setTitleZh('');
      setTitleJa('');
      setUrl('');
      setNotes('');
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
              <ClipboardPaste className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {t('Quick Capture — Paste-to-Import', '快速擷取 — 貼上連結或文字匯入', lang)}
              </h3>
              <p className="text-[11px] text-slate-500">
                {t('ChicTrip, Klook, KKday, Booking, Agoda, Google Maps or blogs', '支援去趣、Klook、KKday、Booking、Agoda、Google 地圖或部落格', lang)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Paste box */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold text-slate-700">
            {t('1. Paste URL or copied share text', '1. 貼上網址或分享文字片段', lang)}
          </label>
          <textarea
            rows={3}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder="e.g. https://www.klook.com/zh-TW/activity/1234-yufuin-day-tour/ 由布院金鱗湖一日遊"
            className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-orange-500 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAnalyze(rawInput)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t('Auto-Detect Provider & Pre-Fill', '自動偵測平台並預填欄位', lang)}
            </button>
            <button
              type="button"
              onClick={() => {
                const demo =
                  '去趣推薦：博多大名鬆餅咖啡廳 https://www.chictrip.com.tw/place/tenjin-daimyo-cafe';
                setRawInput(demo);
                handleAnalyze(demo);
              }}
              className="text-[11px] font-bold text-orange-700 hover:underline"
            >
              {t('Try Sample Snippet', '試貼去趣範例', lang)}
            </button>
          </div>
        </div>

        {/* Editable Bilingual Form */}
        <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-200 pt-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Save As', '儲存為類型', lang)}
              </label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as typeof targetType)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2 font-bold"
              >
                <option value="place">Place / 景點美食</option>
                <option value="itinerary">Place + Add to Itinerary / 景點並排入行程</option>
                <option value="hotel">Hotel / 候選飯店</option>
                <option value="external">Pass / Tour / Activity / 票券行程</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Detected Provider', '偵測來源平台', lang)}
              </label>
              <select
                value={providerId}
                onChange={(e) => setProviderId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2 font-bold"
              >
                <option value="manual">Manual / My Notes</option>
                {dataset.providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.zh} ({p.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Title (English)', '英文名稱', lang)} *
              </label>
              <input
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Title (Traditional Chinese)', '繁體中文名稱', lang)}
              </label>
              <input
                value={titleZh}
                onChange={(e) => setTitleZh(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t('Japanese Name (Optional — for Taxi Card)', '日文名稱（選填 — 用於計程車提示卡）', lang)}
            </label>
            <input
              value={titleJa}
              onChange={(e) => setTitleJa(e.target.value)}
              placeholder="例：大名カフェ / 博多ホテル"
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Neighborhood', '區域', lang)}
              </label>
              <select
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value as NeighborhoodId)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2"
              >
                <option value="hakata">Hakata / 博多</option>
                <option value="nakasu">Nakasu / 中洲運河城</option>
                <option value="tenjin">Tenjin / 天神</option>
                <option value="ohori-momochi">Ohori / Momochi</option>
                <option value="daytrip">Day Trip / 近郊</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Nearest Station', '最近車站', lang)}
              </label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2"
              >
                {dataset.stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.codes[0]}] {s.name.zh}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(targetType === 'place' || targetType === 'itinerary') && (
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Category', '分類', lang)}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PlaceCategory)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2"
              >
                <option value="landmark">Landmark / 景點</option>
                <option value="food">Food & Cafe / 美食咖啡</option>
                <option value="shopping">Shopping / 購物</option>
                <option value="daytrip">Day Trip / 一日遊</option>
                <option value="essential">Essential / 實用補給</option>
              </select>
            </div>
          )}

          {(targetType === 'itinerary' || targetType === 'external') && (
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t('Link to Itinerary Day', '連結至行程天數', lang)}
              </label>
              <select
                value={dayId}
                onChange={(e) => setDayId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-2"
              >
                {dataset.itinerary.days.map((d) => (
                  <option key={d.id} value={d.id}>
                    Day {d.dayNumber} ({d.date})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t('Source URL', '原始連結', lang)}
            </label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t('Notes', '備註筆記', lang)}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-extrabold text-white hover:bg-orange-500 transition"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" />
                {t('Saved!', '已成功匯入！', lang)}
              </>
            ) : (
              t('Save to Travel Companion', '儲存至旅程資料庫', lang)
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
