import { Property, PropertyFilters } from '@/types/models';

export const DEFAULT_FILTERS: PropertyFilters = {
  query: '',
  city: 'All Cities',
  locality: '',
  minRent: 0,
  maxRent: 100000,
  propertyTypes: [],
  bhkList: [],
  furnishingList: [],
  availability: [],
  amenities: [],
  familyPreferred: false,
  bachelorFriendly: false,
  gatedCommunity: false,
  sortBy: 'recommended',
};

export function countActiveFilters(f: PropertyFilters): number {
  let count = 0;
  if (f.city && f.city !== 'All Cities') count++;
  if (f.locality) count++;
  if (f.minRent > 0 || f.maxRent < 100000) count++;
  count += f.propertyTypes.length;
  count += f.bhkList.length;
  count += f.furnishingList.length;
  count += f.availability.length;
  count += f.amenities.length;
  if (f.familyPreferred) count++;
  if (f.bachelorFriendly) count++;
  if (f.gatedCommunity) count++;
  return count;
}

export function filterAndSortProperties(
  properties: Property[],
  filters: PropertyFilters,
  onlyActive = true
): Property[] {
  const q = filters.query.trim().toLowerCase();
  const loc = filters.locality.trim().toLowerCase();

  const filtered = properties.filter((p) => {
    if (onlyActive && p.listingStatus !== 'active') return false;

    if (q) {
      const hay = `${p.title} ${p.city} ${p.locality} ${p.address} ${p.propertyType} ${p.state} ${p.landmark ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (filters.city && filters.city !== 'All Cities' && p.city !== filters.city) {
      return false;
    }

    if (loc && !p.locality.toLowerCase().includes(loc) && !p.address.toLowerCase().includes(loc)) {
      return false;
    }

    if (p.rent < filters.minRent || p.rent > filters.maxRent) {
      return false;
    }

    if (filters.propertyTypes.length > 0 && !filters.propertyTypes.includes(p.propertyType)) {
      return false;
    }

    if (filters.bhkList.length > 0) {
      const matchesBhk = filters.bhkList.some((b) => (b === 5 ? p.bhk >= 5 : p.bhk === b));
      if (!matchesBhk) return false;
    }

    if (filters.furnishingList.length > 0 && !filters.furnishingList.includes(p.furnishing)) {
      return false;
    }

    if (filters.availability.length > 0 && !filters.availability.includes(p.availabilityStatus)) {
      return false;
    }

    if (filters.amenities.length > 0) {
      const hasAll = filters.amenities.every((a) => p.amenities.includes(a));
      if (!hasAll) return false;
    }

    if (filters.familyPreferred && !p.familyPreferred && p.preferredTenantType !== 'Family' && p.preferredTenantType !== 'Anyone') {
      return false;
    }

    if (filters.bachelorFriendly && !p.bachelorFriendly && p.preferredTenantType !== 'Bachelors' && p.preferredTenantType !== 'Working Professionals' && p.preferredTenantType !== 'Anyone') {
      return false;
    }

    if (filters.gatedCommunity && !p.gatedCommunity && !p.amenities.includes('Gated Community')) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.rent - b.rent);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.rent - a.rent);
      break;
    case 'recent':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'popularity':
      sorted.sort((a, b) => b.popularity - a.popularity);
      break;
    case 'recommended':
    default:
      sorted.sort((a, b) => {
        const scoreA = a.popularity * 0.7 + (a.availabilityStatus === 'Available Now' ? 15 : 0);
        const scoreB = b.popularity * 0.7 + (b.availabilityStatus === 'Available Now' ? 15 : 0);
        return scoreB - scoreA;
      });
  }
  return sorted;
}
