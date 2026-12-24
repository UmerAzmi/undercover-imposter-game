import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, FolderSearch, Plus, Search, Sparkles, Trash2, X } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { ScrollArea } from '../components/ScrollArea'
import { Dropdown } from '../components/Dropdown'
import { useLocale, useT } from '../i18n/LocaleProvider'
import { CATEGORY_IDS } from '../i18n/locales'
import type { CategoryWord, CustomCategory } from '../game/types'

type FilterMode = 'all' | 'selected' | 'custom'

type Props = {
  selected: string[]
  customCategories: CustomCategory[]
  onToggle: (id: string) => void
  onAddCustomCategory: (cat: CustomCategory) => void
  onDeleteCustomCategory: (id: string) => void
  onContinue: () => void
  onBack: () => void
}

export function CategoriesScreen({
  selected,
  customCategories,
  onToggle,
  onAddCustomCategory,
  onDeleteCustomCategory,
  onContinue,
  onBack,
}: Props) {
  const t = useT()
  const { bundle } = useLocale()
  const [showModal, setShowModal] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FilterMode>('all')
  const canContinue = selected.length >= 1

  const q = query.trim().toLowerCase()

  const filteredCustom = useMemo(() => {
    return customCategories.filter((cat) => {
      if (filter === 'selected' && !selected.includes(cat.id)) return false
      if (!q) return true
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
      )
    })
  }, [customCategories, filter, q, selected])

  const filteredBuiltIn = useMemo(() => {
    if (filter === 'custom') return []
    return CATEGORY_IDS.filter((id) => {
      const meta = bundle?.categories[id]
      if (!meta) return false
      if (filter === 'selected' && !selected.includes(id)) return false
      if (!q) return true
      return (
        meta.name.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q)
      )
    })
  }, [bundle?.categories, filter, q, selected])

  const noResults = filteredCustom.length === 0 && filteredBuiltIn.length === 0

  return (
    <>
      <Screen
        footer={
          <Button onClick={onContinue} disabled={!canContinue}>
            <span className="flex items-center justify-between w-full">
              <span>{t('categories.continue')}</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20">
                {t('categories.countSuffix', { count: selected.length })}
              </span>
            </span>
          </Button>
        }
      >
        <ScreenHeader title={t('categories.title')} onBack={onBack} />

        {/* Search & Filter Controls */}
        <div className="flex items-center gap-2 pb-2.5 shrink-0">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search themes..."
              aria-label="Search categories"
              className="w-full h-10 pl-9 pr-8 rounded-xl bg-card border border-line text-xs sm:text-sm text-fg placeholder:text-muted/70 outline-none focus:border-accent transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-muted hover:text-fg flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <Dropdown
            value={filter}
            ariaLabel="Filter categories"
            className="w-32 shrink-0"
            options={[
              { value: 'all', label: 'All' },
              { value: 'selected', label: `Selected (${selected.length})` },
              { value: 'custom', label: `Custom (${customCategories.length})` },
            ]}
            onChange={setFilter}
          />
        </div>

        <ScrollArea className="flex-1 min-h-0" contentClassName="space-y-2.5 pr-2 pb-2">
          {/* Create Category CTA */}
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="w-full text-left bg-surface/80 hover:bg-surface border border-dashed border-accent/45 hover:border-accent rounded-2xl px-4 py-3.5 flex items-center justify-center gap-2 font-semibold text-sm text-fg press-ios-soft"
          >
            <Sparkles className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>{t('categories.newCategory')}</span>
          </button>

          {noResults && (
            <div className="bg-card border border-line rounded-3xl p-6 text-center space-y-3">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-surface border border-line text-muted flex items-center justify-center">
                <FolderSearch className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-display font-bold text-sm text-fg">No matching categories</p>
                <p className="text-xs text-muted">
                  Try another search or reset the active filter.
                </p>
              </div>
              <Button
                size="md"
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setFilter('all')
                }}
              >
                Reset filters
              </Button>
            </div>
          )}

          {/* Custom Categories */}
          {filteredCustom.map((cat) => {
            const isSelected = selected.includes(cat.id)
            return (
              <div
                key={cat.id}
                className={
                  `relative w-full rounded-2xl bg-card border flex items-start gap-3 p-3.5 shadow-sm transition-all ` +
                  (isSelected ? 'border-accent ring-2 ring-accent/25' : 'border-line hover:border-muted/40')
                }
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => onToggle(cat.id)}
                  className="flex-1 flex items-start gap-3 text-left min-w-0"
                >
                  <div className="h-11 w-11 rounded-2xl bg-surface border border-line flex items-center justify-center text-2xl shrink-0" aria-hidden="true">
                    {cat.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base leading-tight truncate text-fg">
                        {cat.name}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold rounded-md bg-accent/15 text-accent shrink-0">
                        {t('categories.custom')}
                      </span>
                    </div>
                    <div className="text-xs text-muted mt-1 leading-snug">{cat.description}</div>
                    <div className="text-[11px] text-muted/80 font-medium mt-1">
                      {cat.words.length} words
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0 mt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteCustomCategory(cat.id)
                    }}
                    title={t('categories.modal.delete')}
                    aria-label={t('categories.modal.delete')}
                    className="h-8 w-8 rounded-full flex items-center justify-center text-muted hover:text-danger hover:bg-danger/10 press-ios"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggle(cat.id)}
                    aria-hidden="true"
                    className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-accent text-white shadow-sm'
                        : 'bg-surface border border-line text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </button>
                </div>
              </div>
            )
          })}

          {/* Built-in Categories */}
          {filteredBuiltIn.map((id) => {
            const meta = bundle?.categories[id]
            if (!meta) return null
            const isSelected = selected.includes(id)
            return (
              <button
                key={id}
                type="button"
                role="checkbox"
                aria-checked={isSelected}
                onClick={() => onToggle(id)}
                className={
                  `w-full text-left bg-card rounded-2xl p-3.5 flex items-start gap-3 border shadow-sm press-ios-soft transition-all ` +
                  (isSelected
                    ? 'border-accent ring-2 ring-accent/25'
                    : 'border-line hover:border-muted/40')
                }
              >
                <div
                  className="h-11 w-11 rounded-2xl bg-surface border border-line flex items-center justify-center text-2xl shrink-0"
                  aria-hidden="true"
                >
                  {meta.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-base leading-tight text-fg">
                    {meta.name}
                  </div>
                  <div className="text-xs text-muted mt-1 leading-snug">{meta.description}</div>
                </div>
                <div
                  className={`h-6 w-6 rounded-full mt-1 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-accent text-white shadow-sm'
                      : 'bg-surface border border-line text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </div>
              </button>
            )
          })}
        </ScrollArea>
      </Screen>

      <AnimatePresence>
        {showModal && (
          <CreateCategoryModal
            onClose={() => setShowModal(false)}
            onSave={(cat) => {
              onAddCustomCategory(cat)
              setShowModal(false)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function CreateCategoryModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (cat: CustomCategory) => void
}) {
  const t = useT()
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [emoji, setEmoji] = useState('⭐')
  const [words, setWords] = useState<CategoryWord[]>([
    { word: '', hint: '' },
    { word: '', hint: '' },
    { word: '', hint: '' },
  ])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleWordChange = (index: number, field: 'word' | 'hint', val: string) => {
    setWords((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: val }
      return next
    })
  }

  const addWordRow = () => {
    setWords((prev) => [...prev, { word: '', hint: '' }])
  }

  const removeWordRow = (index: number) => {
    if (words.length <= 1) return
    setWords((prev) => prev.filter((_, i) => i !== index))
  }

  const validWords = words.filter((w) => w.word.trim().length > 0)
  const canSave = name.trim().length > 0 && validWords.length >= 3

  const submit = () => {
    if (!canSave) return
    const custom: CustomCategory = {
      id: `custom:${Date.now()}`,
      name: name.trim(),
      description: desc.trim() || t('categories.custom'),
      emoji: emoji.trim() || '⭐',
      words: validWords.map((w) => ({ word: w.word.trim(), hint: w.hint.trim() })),
    }
    onSave(custom)
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t('categories.modal.title')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
        className="w-full max-w-lg bg-card border border-line rounded-3xl p-5 space-y-4 max-h-[90dvh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-line">
          <h2 className="font-display text-lg font-bold text-fg">{t('categories.modal.title')}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('categories.modal.cancel')}
            className="h-8 w-8 rounded-full bg-surface text-muted hover:text-fg flex items-center justify-center press-ios"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ScrollArea className="flex-1 min-h-0" contentClassName="space-y-3 pr-2 pb-2">
          <div className="grid grid-cols-[4rem_1fr] gap-2.5">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">{t('categories.modal.emoji')}</label>
              <input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={4}
                className="w-full h-11 bg-surface border border-line rounded-xl text-center text-xl outline-none focus:border-accent text-fg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">{t('categories.modal.name')}</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('categories.modal.namePlaceholder')}
                className="w-full h-11 bg-surface border border-line rounded-xl px-3 text-fg text-sm outline-none focus:border-accent placeholder:text-muted/60"
                maxLength={30}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted block mb-1">{t('categories.modal.description')}</label>
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={t('categories.modal.descPlaceholder')}
              className="w-full h-11 bg-surface border border-line rounded-xl px-3 text-fg text-sm outline-none focus:border-accent placeholder:text-muted/60"
              maxLength={50}
            />
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-fg/80">
                {t('categories.modal.wordsTitle')}{' '}
                <span className={validWords.length >= 3 ? 'text-success' : 'text-muted'}>
                  ({validWords.length}/3+)
                </span>
              </label>
              <button
                type="button"
                onClick={addWordRow}
                className="inline-flex items-center gap-1 text-xs text-accent font-bold hover:underline"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Word</span>
              </button>
            </div>

            <div className="space-y-2">
              {words.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={item.word}
                    onChange={(e) => handleWordChange(idx, 'word', e.target.value)}
                    placeholder={t('categories.modal.wordPlaceholder')}
                    className="flex-1 min-w-0 h-10 bg-surface border border-line rounded-xl px-3 text-fg text-sm outline-none focus:border-accent placeholder:text-muted/60"
                  />
                  <input
                    value={item.hint}
                    onChange={(e) => handleWordChange(idx, 'hint', e.target.value)}
                    placeholder={t('categories.modal.hintPlaceholder')}
                    className="w-28 sm:w-36 h-10 bg-surface border border-line rounded-xl px-3 text-fg text-xs outline-none focus:border-accent placeholder:text-muted/60"
                  />
                  <button
                    type="button"
                    onClick={() => removeWordRow(idx)}
                    disabled={words.length <= 1}
                    aria-label="Remove word row"
                    className="h-9 w-9 rounded-full text-muted hover:text-danger hover:bg-danger/10 disabled:opacity-25 flex items-center justify-center shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            {!canSave && (
              <p className="text-xs text-muted mt-2">
                {t('categories.modal.minWordsHint')}
              </p>
            )}
          </div>
        </ScrollArea>

        <div className="flex gap-2.5 pt-2 border-t border-line">
          <Button variant="secondary" size="md" onClick={onClose} className="flex-1">
            {t('categories.modal.cancel')}
          </Button>
          <Button size="md" disabled={!canSave} onClick={submit} className="flex-1">
            {t('categories.modal.save')}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
