import React, { useMemo, useState } from 'react';
import {
  NotebookPen,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Star,
  RefreshCw,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type {
  AppDataset,
  JournalCategory,
  LanguageMode,
  TripJournalEntry,
} from '../../types';
import { getLocalized, t } from '../../logic/i18n';
import { buildPlaceGoogleMapsUrl } from '../../logic/maps';

interface JournalHubProps {
  dataset: AppDataset;
  lang: LanguageMode;
  onAddEntry: (entry: TripJournalEntry) => void;
  onUpdateEntry: (entry: TripJournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onUpdateSharedMemo: (memo: string) => void;
  onOpenSyncModal: () => void;
}

const JOURNAL_CATS: Record<
  JournalCategory,
  { icon: string; en: string; zh: string; badge: string }
> = {
  general: { icon: '💭', en: 'Trip Diary', zh: '旅途日記', badge: 'bg-slate-800 text-white' },
  food: { icon: '🍜', en: 'Food Review', zh: '美食心得', badge: 'bg-orange-600 text-white' },
  aot: { icon: '⚔️', en: 'AoT Pilgrimage', zh: '巨人朝聖感想', badge: 'bg-emerald-700 text-white' },
  shopping: { icon: '🛍️', en: 'Shopping Haul', zh: '購物戰利品', badge: 'bg-rose-600 text-white' },
  transit: { icon: '🚆', en: 'Transit Note', zh: '交通實測筆記', badge: 'bg-blue-700 text-white' },
  prep: { icon: '📋', en: 'Pre-Trip Prep', zh: '行前備忘', badge: 'bg-indigo-700 text-white' },
};

const QUICK_AUTHORS = ['建亨', 'Yu Hsuan', '旅伴 3', '朝聖三人組'];

export const JournalHub: React.FC<JournalHubProps> = ({
  dataset,
  lang,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onUpdateSharedMemo,
  onOpenSyncModal,
}) => {
  const entries = dataset.journalEntries ?? [];
  const sharedMemo = dataset.sharedMemo ?? '';

  const [dayFilter, setDayFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<'all' | JournalCategory>('all');

  // New / Edit entry state
  const [author, setAuthor] = useState<string>(() => {
    if (typeof window === 'undefined') return '建亨';
    return window.localStorage.getItem('fukuoka_sync_author_v1') || '建亨';
  });
  const [dayId, setDayId] = useState<string>('day-2');
  const [category, setCategory] = useState<JournalCategory>('general');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [linkedPlaceId, setLinkedPlaceId] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (dayFilter !== 'all' && e.dayId !== dayFilter) return false;
      if (catFilter !== 'all' && e.category !== catFilter) return false;
      return true;
    });
  }, [entries, dayFilter, catFilter]);

  const getDayLabel = (dId: string) => {
    if (dId === 'prep') return t('Pre-Trip Prep', '行前準備', lang);
    if (dId === 'overall') return t('Overall Reflection', '整趟總心得', lang);
    const d = dataset.itinerary.days.find((x) => x.id === dId);
    return d ? `Day ${d.dayNumber} (${d.date.slice(5)})` : dId;
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setRating(5);
    setLinkedPlaceId('');
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    const now = new Date().toISOString();
    try {
      window.localStorage.setItem('fukuoka_sync_author_v1', author.trim() || '旅伴');
    } catch {
      // ignore
    }

    if (editingId) {
      const existing = entries.find((x) => x.id === editingId);
      if (existing) {
        onUpdateEntry({
          ...existing,
          dayId,
          category,
          author: author.trim() || '旅伴',
          title: title.trim() || getDayLabel(dayId),
          content: content.trim(),
          rating,
          linkedPlaceId: linkedPlaceId || undefined,
          updatedAt: now,
        });
      }
      resetForm();
      return;
    }

    const newEntry: TripJournalEntry = {
      id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dayId,
      category,
      author: author.trim() || '旅伴',
      title: title.trim() || getDayLabel(dayId),
      content: content.trim(),
      rating,
      linkedPlaceId: linkedPlaceId || undefined,
      createdAt: now,
      updatedAt: now,
    };
    onAddEntry(newEntry);
    resetForm();
  };

  const startEdit = (entry: TripJournalEntry) => {
    setEditingId(entry.id);
    setAuthor(entry.author);
    setDayId(entry.dayId);
    setCategory(entry.category);
    setTitle(entry.title);
    setContent(entry.content);
    setRating(entry.rating ?? 5);
    setLinkedPlaceId(entry.linkedPlaceId ?? '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <NotebookPen className="h-3.5 w-3.5" />
            TRIP JOURNAL & REFLECTIONS · 旅途紀錄與心得
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t(
              'Travel Diary, Food Reviews & Shared Memo Pad',
              '旅途紀錄、美食評分與三人共用備忘錄',
              lang
            )}
          </h2>
        </div>

        <button
          onClick={onOpenSyncModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 transition shadow-xs"
        >
          <RefreshCw className="h-4 w-4" />
          {t('Sync Notes With Companions', '把最新行程與心得同步給旅伴', lang)}
        </button>
      </div>

      {/* Top Grid: Shared Scratchpad + New Journal Entry Composer */}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        {/* Left: Auto-saving Shared Scratchpad */}
        <section className="rounded-2xl border-2 border-amber-200 bg-amber-50/50 p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-600" />
              {t('Shared Trip Scratchpad (Auto-Saved)', '自由隨手記／共用備忘錄（輸入即自動儲存）', lang)}
            </h3>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
              ✓ {t('Auto-Saved', '已自動保存', lang)}
            </span>
          </div>
          <p className="text-[11px] text-amber-900/80">
            {t(
              'Jot down packing checklists, souvenir budgets, flight seat numbers, or quick ideas. Automatically persisted on refresh!',
              '隨時記錄打包清單、伴手禮預算、分帳金額或靈感，重新整理不會消失，也會一併打包進旅伴同步連結！',
              lang
            )}
          </p>
          <textarea
            value={sharedMemo}
            onChange={(e) => onUpdateSharedMemo(e.target.value)}
            rows={11}
            placeholder={t(
              'Write anything here... (packing list, souvenir wishlists, shared expenses)',
              '在這裡隨手寫下任何紀錄（打包清單、必買藥妝、三人公費紀錄...）',
              lang
            )}
            className="w-full flex-1 rounded-xl border border-amber-300 bg-white p-3 text-xs sm:text-sm text-slate-800 leading-relaxed focus:border-amber-500 focus:outline-none"
          />
        </section>

        {/* Right: Add / Edit Structured Reflection Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <NotebookPen className="h-4 w-4 text-orange-600" />
              {editingId
                ? t('Edit Journal Entry', '編輯紀錄與心得', lang)
                : t('Write a New Record / Reflection', '寫一則新紀錄／心得', lang)}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900"
              >
                <X className="h-3.5 w-3.5" />
                {t('Cancel Edit', '取消編輯', lang)}
              </button>
            )}
          </div>

          {/* Author + Day + Category */}
          <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-600">{t('Author', '撰寫者', lang)}</label>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="建亨 / Yu Hsuan"
                className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 font-semibold"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {QUICK_AUTHORS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAuthor(a)}
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      author === a
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600">{t('Day', '對應天數', lang)}</label>
              <select
                value={dayId}
                onChange={(e) => setDayId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 font-semibold"
              >
                <option value="prep">{t('Pre-Trip Prep', '行前準備', lang)}</option>
                {dataset.itinerary.days.map((d) => (
                  <option key={d.id} value={d.id}>
                    Day {d.dayNumber} ({d.date.slice(5)})
                  </option>
                ))}
                <option value="overall">{t('Overall Trip', '整趟總心得', lang)}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-600">{t('Category', '分類', lang)}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as JournalCategory)}
                className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 font-semibold"
              >
                {(Object.keys(JOURNAL_CATS) as JournalCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {JOURNAL_CATS[cat].icon} {t(JOURNAL_CATS[cat].en, JOURNAL_CATS[cat].zh, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title + Rating */}
          <div className="grid gap-2.5 sm:grid-cols-[1fr_auto] items-center">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t(
                'Headline (e.g. Seeing the Levi Statue at Hita Station! / Best Wagyu in Hakata)',
                '標題（例：見到日田站兵長銅像太感動！／博多牛まぶし三吃實評）',
                lang
              )}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold focus:border-orange-500 focus:outline-none"
            />
            <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-0.5"
                  title={`${n} stars`}
                >
                  <Star
                    className={`h-4 w-4 ${
                      n <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Optional Linked Place */}
          <select
            value={linkedPlaceId}
            onChange={(e) => setLinkedPlaceId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="">
              {t('(Optional) Tag a Place from our 76 spots...', '（選填）關聯一個景點／店家（會自動附 Google Maps 連結）...', lang)}
            </option>
            {dataset.places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.zh}
              </option>
            ))}
          </select>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder={t(
              'Write your reflections, food notes, queue time, prices paid, or funny memories...',
              '寫下詳細心得、排隊時間、實際花費、必點菜色、或三人旅途趣事...',
              lang
            )}
            className="w-full rounded-xl border border-slate-300 p-3 text-xs sm:text-sm leading-relaxed focus:border-orange-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!title.trim() && !content.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-500 disabled:opacity-40 transition"
          >
            {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId
              ? t('Save Updated Entry', '儲存修改（自動保存於本機）', lang)
              : t('Save Record & Reflection', '新增紀錄與心得（自動保存於本機）', lang)}
          </button>
        </form>
      </div>

      {/* Saved Entries Feed */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900">
            {t(`Saved Records & Reflections (${filteredEntries.length})`, `已保存的紀錄與心得（${filteredEntries.length} 則）`, lang)}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="all">{t('All Days', '全部天數', lang)}</option>
              <option value="prep">{t('Pre-Trip Prep', '行前準備', lang)}</option>
              {dataset.itinerary.days.map((d) => (
                <option key={d.id} value={d.id}>
                  Day {d.dayNumber} ({d.date.slice(5)})
                </option>
              ))}
              <option value="overall">{t('Overall Trip', '整趟總心得', lang)}</option>
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as typeof catFilter)}
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="all">{t('All Categories', '全部分類', lang)}</option>
              {(Object.keys(JOURNAL_CATS) as JournalCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {JOURNAL_CATS[cat].icon} {t(JOURNAL_CATS[cat].en, JOURNAL_CATS[cat].zh, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            {t(
              'No journal entries match this filter yet. Write your first reflection above!',
              '目前尚無符合條件的心得紀錄，快在上方寫下第一則吧！',
              lang
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredEntries.map((entry) => {
              const catMeta = JOURNAL_CATS[entry.category] ?? JOURNAL_CATS.general;
              const linkedPlace = entry.linkedPlaceId
                ? dataset.places.find((p) => p.id === entry.linkedPlaceId)
                : undefined;

              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${catMeta.badge}`}
                        >
                          {catMeta.icon} {t(catMeta.en, catMeta.zh, lang)}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {getDayLabel(entry.dayId)}
                        </span>
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          ✍️ {entry.author}
                        </span>
                      </div>
                      {entry.rating && (
                        <span className="text-xs font-black text-amber-500">
                          {'★'.repeat(entry.rating)}
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-extrabold text-slate-900">{entry.title}</h4>

                    {linkedPlace && (
                      <a
                        href={buildPlaceGoogleMapsUrl(linkedPlace)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition"
                      >
                        <MapPin className="h-3 w-3" />
                        {getLocalized(linkedPlace.name, lang)}
                      </a>
                    )}

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {entry.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                    <span>{new Date(entry.updatedAt).toLocaleString()}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEdit(entry)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-bold text-slate-600 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3 w-3" />
                        {t('Edit', '編輯', lang)}
                      </button>
                      <button
                        onClick={() => onDeleteEntry(entry.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-bold text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3 w-3" />
                        {t('Delete', '刪除', lang)}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
