import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import {
  addSynonym,
  createCategory,
  fetchCategories,
  type TaxonomyCategory,
} from '../lib/taxonomyApi'

export default function TaxonomyPage() {
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [categoryModal, setCategoryModal] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [categorySlug, setCategorySlug] = useState('')
  const [synonymTerm, setSynonymTerm] = useState('')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-taxonomy'],
    queryFn: fetchCategories,
  })

  const categories = data ?? []
  const selected = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? null,
    [categories, selectedId],
  )

  const roots = useMemo(() => {
    const byParent = new Map<number | null, TaxonomyCategory[]>()
    for (const cat of categories) {
      const key = cat.parent_id
      const list = byParent.get(key) ?? []
      list.push(cat)
      byParent.set(key, list)
    }
    return byParent
  }, [categories])

  const createMutation = useMutation({
    mutationFn: () =>
      createCategory({
        name: categoryName.trim(),
        slug: categorySlug.trim() || undefined,
      }),
    onSuccess: async (category) => {
      toast.success('Category created')
      setCategoryModal(false)
      setCategoryName('')
      setCategorySlug('')
      setSelectedId(category.id)
      await queryClient.invalidateQueries({ queryKey: ['admin-taxonomy'] })
    },
    onError: () => toast.error('Could not create category'),
  })

  const synonymMutation = useMutation({
    mutationFn: () => {
      if (!selected) throw new Error('No category selected')
      return addSynonym(selected.id, synonymTerm.trim())
    },
    onSuccess: async () => {
      toast.success('Synonym added')
      setSynonymTerm('')
      await queryClient.invalidateQueries({ queryKey: ['admin-taxonomy'] })
    },
    onError: () => toast.error('Could not add synonym'),
  })

  function renderTree(parentId: number | null, depth = 0): ReactNode {
    const nodes = roots.get(parentId) ?? []
    return nodes.map((cat) => (
      <div key={cat.id}>
        <button
          type="button"
          onClick={() => setSelectedId(cat.id)}
          className={[
            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition',
            selectedId === cat.id
              ? 'bg-rodwork-cyan/20 text-rodwork-blue'
              : 'hover:bg-slate-50 text-slate-800',
          ].join(' ')}
          style={{ paddingLeft: `${12 + depth * 16}px` }}
        >
          <span className="font-medium">{cat.name}</span>
          <span className="text-xs text-slate-500">
            {cat.synonyms?.length ?? 0} synonyms
          </span>
        </button>
        {renderTree(cat.id, depth + 1)}
      </div>
    ))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Taxonomy</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage service categories and search synonyms.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCategoryModal(true)}
          className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white hover:bg-rodwork-blue/90"
        >
          New Category
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {isLoading ? (
            <p className="p-2 text-sm text-slate-500">Loading categories…</p>
          ) : isError ? (
            <div className="space-y-3 p-2">
              <p className="text-sm text-red-700">Failed to load taxonomy.</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <p className="p-2 text-sm text-slate-500">
              No categories yet. Create the first one.
            </p>
          ) : (
            <div className="space-y-1">{renderTree(null)}</div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {selected == null ? (
            <p className="text-sm text-slate-500">
              Select a category to view and add synonyms.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {selected.name}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  slug: {selected.slug}
                  {selected.is_active ? '' : ' · inactive'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Synonyms
                </p>
                <ul className="mt-2 space-y-1">
                  {(selected.synonyms ?? []).length === 0 ? (
                    <li className="text-sm text-slate-500">No synonyms yet.</li>
                  ) : (
                    selected.synonyms.map((s) => (
                      <li
                        key={s.id}
                        className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800"
                      >
                        {s.term}
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!synonymTerm.trim()) return
                  synonymMutation.mutate()
                }}
              >
                <input
                  value={synonymTerm}
                  onChange={(e) => setSynonymTerm(e.target.value)}
                  placeholder="New synonym"
                  aria-label="New synonym"
                  className="min-w-[12rem] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                />
                <button
                  type="submit"
                  disabled={synonymMutation.isPending}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Add Synonym
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {categoryModal ? (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-category-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3
              id="new-category-title"
              className="text-lg font-semibold text-slate-900"
            >
              New Category
            </h3>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                createMutation.mutate()
              }}
            >
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Name
                </span>
                <input
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Slug (optional)
                </span>
                <input
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  placeholder="auto-generated from name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-rodwork-blue focus:ring-2 focus:ring-rodwork-cyan"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCategoryModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-lg bg-rodwork-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
