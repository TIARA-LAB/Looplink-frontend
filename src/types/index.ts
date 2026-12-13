export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface Listing {
  id: string;
  organizationId: string;
  facilityId?: string;
  materialTypeId: string;
  materialGradeId?: string;
  title: string;
  description?: string;
  mode: "FIXED_PRICE" | "NEGOTIABLE" | "FREE";
  quantity: number;
  unit: string;
  askingPrice?: number;
  currency?: string;
  expiresAt?: string;
  status: "DRAFT" | "PUBLISHED" | "RESERVED" | "PARTIALLY_RESERVED" | "SOLD" | "CANCELLED" | "EXPIRED";
  createdAt: string;
  updatedAt: string;
}

export interface BuyerRequirement {
  id: string;
  organizationId: string;
  receivingFacilityId?: string;
  materialTypeId: string;
  materialGradeId?: string;
  requiredQuantity: number;
  minAcceptableQuantity?: number;
  maxAcceptableQuantity?: number;
  preferredPriceMin?: number;
  preferredPriceMax?: number;
  currency?: string;
  acceptedCondition?: string;
  serviceArea?: string;
  collectionPreference?: string;
  expiresAt?: string;
  status: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  listingId: string;
  buyerOrganizationId: string;
  quantity: number;
  price: number;
  currency: string;
  conditions?: string;
  expiresAt: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN" | "EXPIRED";
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  buyerOrganizationId: string;
  supplierOrganizationId: string;
  listingId?: string;
  offerId?: string;
  agreedMaterial: string;
  agreedQuantity: number;
  agreedPrice: number;
  currency: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionRequest {
  id: string;
  transactionId: string;
  collectionLocation: string;
  destination: string;
  expectedQuantity: number;
  preferredCollectionTime?: string;
  status:
    | "REQUESTED"
    | "AWAITING_ASSIGNMENT"
    | "ASSIGNED"
    | "ACCEPTED"
    | "SCHEDULED"
    | "PICKED_UP"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "FAILED"
    | "CANCELLED";
  createdAt: string;
  updatedAt: string;
}

export interface MaterialBatch {
  id: string;
  materialType: string;
  materialGrade?: string;
  origin: string;
  currentFacility?: string;
  currentQuantity: number;
  currentStatus: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  type: string;
  description?: string;
  verified: boolean;
  createdAt: string;
}

export interface Facility {
  id: string;
  organizationId: string;
  name: string;
  type: string;
  address: string;
  city?: string;
  state?: string;
  verified: boolean;
}

export interface MaterialType {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export interface MaterialGrade {
  id: string;
  name: string;
  materialTypeId: string;
  description?: string;
}
