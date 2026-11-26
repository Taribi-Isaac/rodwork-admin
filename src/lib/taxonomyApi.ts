import { api } from './api'

export type TaxonomySynonym = {
  id: number
  term: string
}

export type TaxonomyCategory = {
  id: number
  parent_id: number | null
  slug: string
  name: string
  description: string | null
  is_active: boolean
  sort_order: number
  synonyms: TaxonomySynonym[]
}

export async function fetchCategories(): Promise<TaxonomyCategory[]> {
  const { data } = await api.get<{ data: TaxonomyCategory[] }>(
    '/admin/taxonomy/categories',
  )
  return data.data
}

export async function createCategory(payload: {
  name: string
  slug?: string
  description?: string
  parent_id?: number | null
}): Promise<TaxonomyCategory> {
  const { data } = await api.post<{ category: TaxonomyCategory }>(
    '/admin/taxonomy/categories',
    payload,
  )
  return data.category
}

export async function updateCategory(
  id: number,
  payload: Partial<{
    name: string
    description: string | null
    is_active: boolean
    sort_order: number
  }>,
): Promise<TaxonomyCategory> {
  const { data } = await api.patch<{ category: TaxonomyCategory }>(
    `/admin/taxonomy/categories/${id}`,
    payload,
  )
  return data.category
}

export async function addSynonym(
  categoryId: number,
  term: string,
): Promise<TaxonomySynonym> {
  const { data } = await api.post<{ synonym: TaxonomySynonym }>(
    '/admin/taxonomy/synonyms',
    { category_id: categoryId, term },
  )
  return data.synonym
}
