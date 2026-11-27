export type ProviderListItem = {
  id: number
  display_name: string | null
  onboarding_state: string
  is_mobile: boolean
  account_status: string | null
  created_at: string | null
}

export type PaginatedProviders = {
  data: ProviderListItem[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type ProviderService = {
  id: number
  name: string
  slug: string
}

export type ProviderCoverageArea = {
  id: number
  area_type: string
  named_area: string | null
  centroid_lat: string | number | null
  centroid_lng: string | number | null
  radius_meters: number | null
  is_active: boolean
  service_category: ProviderService | null
}

export type ProviderTransaction = {
  id: number
  reference: string
  amount: string
  currency: string
  status: string
  purpose: string
  created_at: string | null
}

export type ProviderPromotion = {
  id: number
  status: string
  starts_at: string | null
  ends_at: string | null
  is_active: boolean
  service_category: ProviderService | null
  transaction_id: number | null
}

export type ProviderDetail = {
  id: number
  display_name: string | null
  profile_type: string | null
  onboarding_state: string
  is_mobile: boolean
  is_discoverable: boolean
  is_premium?: boolean
  premium_expires_at?: string | null
  profile_photo_url?: string | null
  business_photo_url?: string | null
  created_at: string | null
  user: {
    id: number | null
    phone: string | null
    email: string | null
    recovery_email: string | null
    account_status: string | null
  }
  coverage_areas: ProviderCoverageArea[]
  services: ProviderService[]
  transactions?: ProviderTransaction[]
  promotions?: ProviderPromotion[]
}

export const ONBOARDING_STATE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'registered', label: 'Registered' },
  { value: 'details_submitted', label: 'Details Submitted' },
  { value: 'discoverable', label: 'Discoverable' },
  { value: 'suspended', label: 'Suspended' },
] as const
