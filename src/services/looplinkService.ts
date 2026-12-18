import { api } from "@/lib/api";

/**
 * All successful NestJS responses are wrapped by TransformInterceptor:
 * { statusCode, timestamp, path, data }. Keep that transport detail here so
 * feature components work with the actual domain payloads.
 */
export interface ApiEnvelope<T> {
  statusCode: number;
  timestamp: string;
  path: string;
  data: T;
}

export interface PageResult<T> {
  items: T[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    [key: string]: unknown;
  };
}

async function get<T>(path: string): Promise<T> {
  const response = await api.get<ApiEnvelope<T>>(path);
  return response.data;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const response = await api.post<ApiEnvelope<T>>(path, body);
  return response.data;
}

async function patch<T>(path: string, body?: unknown): Promise<T> {
  const response = await api.patch<ApiEnvelope<T>>(path, body);
  return response.data;
}

async function put<T>(path: string, body?: unknown): Promise<T> {
  const response = await api.put<ApiEnvelope<T>>(path, body);
  return response.data;
}

const query = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  const value = search.toString();
  return value ? `?${value}` : "";
};

/** Authentication and the signed-in user's profile. */
export const authApi = {
  register: (input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    organizationName?: string;
  }) => post<{ user: User; organization?: Organization | null; accessToken: string; refreshToken: string }>("/auth/register", input),
  login: (input: { email: string; password: string }) =>
    post<{ user: User; organizations: OrganizationMembership[]; accessToken: string; refreshToken: string }>("/auth/login", input),
  refresh: (refreshToken: string) =>
    post<{ accessToken: string; refreshToken: string }>("/auth/refresh", { refreshToken }),
  logout: (refreshToken?: string) => post<{ message: string }>("/auth/logout", { refreshToken }),
  me: () => get<User>("/users/me"),
};

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  emailVerified?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  slug?: string;
  type?: string;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  status?: string;
  [key: string]: unknown;
}
export interface OrganizationMembership {
  id: string;
  name: string;
  role: string;
}

/** Organisation, facilities, members and facility assignments. */
export const organizationsApi = {
  list: (page = 1, limit = 20) =>
    get<PageResult<Organization> | Organization[]>(`/organizations${query({ page, limit })}`),
  get: (id: string) => get<Organization>(`/organizations/${encodeURIComponent(id)}`),
  update: (
    id: string,
    input: {
      name?: string;
      type?: string;
      description?: string;
      email?: string;
      phone?: string;
      website?: string;
      logoUrl?: string;
    }
  ) => patch<Organization>(`/organizations/${encodeURIComponent(id)}`, input),
  uploadLogo: (id: string, logoUrl: string) =>
    post<Organization>(`/organizations/${encodeURIComponent(id)}/logo`, { logoUrl }),
  facilities: (organizationId: string) =>
    get<Facility[]>(`/organizations/${encodeURIComponent(organizationId)}/facilities`),
  createFacility: (organizationId: string, input: Pick<Facility, "name" | "address" | "city" | "state">) =>
    post<Facility>(`/organizations/${encodeURIComponent(organizationId)}/facilities`, input),
  members: (organizationId: string) =>
    get<OrganizationMember[]>(`/organizations/${encodeURIComponent(organizationId)}/members`),
  inviteMember: (organizationId: string, input: { userId: string; role: string; status?: string }) =>
    post<OrganizationMember>(`/organizations/${encodeURIComponent(organizationId)}/members`, input),
  createFacilityMembership: (input: { organizationMemberId: string; facilityId: string; roleId: string; status?: string }) =>
    post<unknown>("/organizations/facility-memberships", input),
  facilityMemberships: (facilityId: string) =>
    get<unknown[]>(`/organizations/facilities/${encodeURIComponent(facilityId)}/memberships`),
};

export interface Facility {
  id: string;
  organizationId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  [key: string]: unknown;
}
export interface OrganizationMember {
  id: string;
  userId: string;
  role: string;
  isActive?: boolean;
  user?: Pick<User, "id" | "email" | "firstName" | "lastName">;
}

/** Material catalogue and grades. */
export const materialsApi = {
  categories: () => get<MaterialCategory[]>("/materials/categories"),
  types: (categoryId?: string) => get<MaterialType[]>(`/materials/types${query({ categoryId })}`),
  type: (id: string) => get<MaterialType>(`/materials/types/${encodeURIComponent(id)}`),
  grades: (materialTypeId: string) => get<MaterialGrade[]>(`/materials/types/${encodeURIComponent(materialTypeId)}/grades`),
};
export interface MaterialCategory { id: string; name: string; types?: MaterialType[]; [key: string]: unknown }
export interface MaterialType { id: string; name: string; category?: MaterialCategory; grades?: MaterialGrade[]; [key: string]: unknown }
export interface MaterialGrade { id: string; name: string; materialTypeId?: string; [key: string]: unknown }

/** Listings and buyer requirements. The API supports materialTypeId/status filters (not free-text q/category). */
export const marketplaceApi = {
  listings: (params: { page?: number; limit?: number; materialTypeId?: string; status?: string } = {}) =>
    get<PageResult<Listing> | Listing[]>(`/listings${query(params)}`),
  listing: (id: string) => get<Listing>(`/listings/${encodeURIComponent(id)}`),
  createListing: (input: CreateListingInput) => post<Listing>("/listings", input),
  requirements: (params: { page?: number; limit?: number; materialTypeId?: string; status?: string } = {}) =>
    get<PageResult<BuyerRequirement> | BuyerRequirement[]>(`/listings/requirements${query(params)}`),
  requirement: (id: string) => get<BuyerRequirement>(`/listings/requirements/${encodeURIComponent(id)}`),
  createRequirement: (input: CreateRequirementInput) => post<BuyerRequirement>("/listings/requirements", input),
};
export interface Listing {
  id: string;
  title: string;
  description?: string | null;
  materialTypeId: string;
  materialType?: MaterialType;
  materialGrade?: MaterialGrade | null;
  quantity: number;
  unit: string;
  askingPrice?: number | null;
  currency?: string;
  mode: "FIXED_PRICE" | "NEGOTIABLE" | "FREE" | string;
  status: string;
  organization?: Organization;
  facility?: Facility | null;
  createdAt: string;
  [key: string]: unknown;
}
export interface CreateListingInput {
  materialTypeId: string;
  materialGradeId?: string;
  facilityId?: string;
  title: string;
  description?: string;
  mode: "FIXED_PRICE" | "NEGOTIABLE" | "FREE";
  quantity: number;
  unit: string;
  askingPrice?: number;
  currency?: string;
  expiresAt?: string;
}
export interface BuyerRequirement {
  id: string;
  title: string;
  description?: string | null;
  materialTypeId: string;
  materialType?: MaterialType;
  minQuantity?: number;
  maxQuantity?: number;
  minPrice?: number;
  maxPrice?: number;
  unit: string;
  currency: string;
  location?: string;
  status: string;
  organization?: Organization;
  [key: string]: unknown;
}
export interface CreateRequirementInput {
  materialTypeId: string;
  materialGradeId?: string;
  description?: string;
  minQuantity?: number;
  maxQuantity?: number;
  minPrice?: number;
  maxPrice?: number;
  unit: string;
  currency?: string;
  location?: string;
  status?: string;
  expiresAt?: string;
}

/** Negotiation and trade execution. */
export const tradingApi = {
  offers: (page = 1, limit = 20) =>
    get<PageResult<Offer> | Offer[]>(`/offers${query({ page, limit })}`),
  directPurchase: (input: { listingId: string; quantity: number; fulfillmentMode?: "SELF_MANAGED" | "PLATFORM_COORDINATED" }) =>
    post<Transaction>("/transactions/direct-purchase", input),
  transactions: (page = 1, limit = 20) =>
    get<PageResult<Transaction> | Transaction[]>(`/transactions${query({ page, limit })}`),
  transaction: (id: string) => get<Transaction>(`/transactions/${encodeURIComponent(id)}`),
  submitOffer: (input: { listingId?: string; requirementId?: string; quantity: number; unit: string; price: number; currency?: string }) =>
    post<Offer>("/offers", input),
  acceptOffer: (id: string, offerId?: string) => post<Transaction>(`/offers/${encodeURIComponent(id)}/accept`, { offerId }),
  counterOffer: (id: string, input: { quantity: number; unit: string; price: number; currency?: string; message?: string }) =>
    post<Offer>(`/offers/${encodeURIComponent(id)}/counter`, input),
  rejectOffer: (id: string, reason?: string) =>
    post<Offer>(`/offers/${encodeURIComponent(id)}/reject`, { reason }),
};
export interface Offer { id: string; status: string; quantity: number; unit: string; price: number; currency: string; [key: string]: unknown }
export interface Transaction {
  id: string;
  reference: string;
  status: string;
  agreedQuantity: number;
  unit: string;
  unitPrice: number;
  totalAmount: number;
  currency: string;
  buyerOrganization?: Organization;
  sellerOrganization?: Organization;
  collections?: Collection[];
  [key: string]: unknown;
}

/** Collections, assignments, transport jobs and scale verification. */
export const collectionsApi = {
  list: (params: { transactionId?: string; page?: number; limit?: number } = {}) =>
    get<PageResult<Collection> | Collection[]>(`/collections${query(params)}`),
  create: (input: {
    transactionId: string;
    pickupAddress: unknown;
    deliveryAddress?: unknown;
    estimatedQuantity: number;
    unit: string;
    scheduledAt?: string;
    materialTypeId?: string;
    materialGradeId?: string;
  }) => post<Collection>("/collections", input),
  verifyWeight: (input: { batchId: string; verifiedQuantity: number; unit: string; weighingLocation?: string; scaleReference?: string }) =>
    post<unknown>("/collections/verify-weight", input),
  assignments: (collectionRequestId?: string, page = 1, limit = 20) =>
    get<unknown[]>(`/collections/assignments${query({ collectionRequestId, page, limit })}`),
  createAssignment: (input: { collectionRequestId: string; collectorOrganizationId: string; assignedUserId?: string; status?: string }) =>
    post<unknown>("/collections/assignments", input),
  updateAssignment: (id: string, input: { status?: string; assignedUserId?: string }) =>
    patch<unknown>(`/collections/assignments/${encodeURIComponent(id)}`, input),
  transportJobs: (collectionRequestId?: string, page = 1, limit = 20) =>
    get<unknown[]>(`/collections/transport-jobs${query({ collectionRequestId, page, limit })}`),
  createTransportJob: (input: { collectionRequestId: string; vehicleIdentifier: string; driverName?: string; driverPhone?: string; scheduledAt?: string }) =>
    post<unknown>("/collections/transport-jobs", input),
  updateTransportJob: (id: string, input: { status?: string; pickedUpAt?: string; deliveredAt?: string }) =>
    patch<unknown>(`/collections/transport-jobs/${encodeURIComponent(id)}`, input),
};
export interface Collection {
  id: string;
  transactionId: string;
  status: string;
  estimatedQuantity: number;
  unit: string;
  pickupAddress?: unknown;
  deliveryAddress?: unknown;
  materialTypeId?: string | null;
  materialGradeId?: string | null;
  materialType?: MaterialType | null;
  materialGrade?: MaterialGrade | null;
  [key: string]: unknown;
}

/** Batch inventory and append-only traceability events. */
export const traceabilityApi = {
  batches: (organizationId?: string, page = 1, limit = 20) =>
    get<PageResult<Batch> | Batch[]>(`/batches${query({ organizationId, page, limit })}`),
  batch: (id: string) => get<Batch>(`/batches/${encodeURIComponent(id)}`),
  createBatch: (input: { materialTypeId: string; materialGradeId?: string; batchNumber: string; quantity: number; unit: string; status?: string }) =>
    post<Batch>("/batches", input),
  recordMovement: (input: { batchId: string; movementType: string; quantity: number; unit: string; sourceFacilityId?: string; destinationFacilityId?: string; reason?: string }) =>
    post<unknown>("/batches/movements", input),
  recordCustodyEvent: (input: { batchId: string; eventType: string; fromOrganizationId?: string; toOrganizationId?: string; reason?: string }) =>
    post<unknown>("/batches/custody-events", input),
  splitBatch: (id: string, splits: { quantity: number; unit: string; organizationId: string }[]) =>
    post<unknown>(`/batches/${encodeURIComponent(id)}/split`, { splits }),
  mergeBatches: (input: { childBatchIds: string[]; resultBatchNumber: string; organizationId: string }) =>
    post<unknown>("/batches/merge", input),
};
export interface Batch { id: string; batchNumber: string; quantity: number; unit: string; status: string; materialType?: MaterialType; [key: string]: unknown }

/** Finance, compliance, integrations, webhooks and MCP administrative endpoints. */
export const financeApi = {
  payments: () => get<unknown[]>("/finance/payments"),
  createPayment: (input: unknown) => post<unknown>("/finance/payments", input),
  confirmPayment: (id: string) => post<unknown>(`/finance/payments/${encodeURIComponent(id)}/confirm`),
  refunds: (input: unknown) => post<unknown>("/finance/refunds", input),
  settlements: () => get<unknown[]>("/finance/settlements"),
  createSettlement: (input: unknown) => post<unknown>("/finance/settlements", input),
  createJournalEntry: (input: { entry: unknown; lines: unknown[] }) => post<unknown>("/finance/journal-entries", input),
  postJournalEntry: (id: string) => post<unknown>(`/finance/journal-entries/${encodeURIComponent(id)}/post`),
};
export const complianceApi = {
  verifications: (organizationId?: string) => get<unknown[]>(`/compliance/verifications${query({ organizationId })}`),
  createVerification: (input: unknown) => post<unknown>("/compliance/verifications", input),
  createDocument: (input: unknown) => post<unknown>("/compliance/compliance-documents", input),
  disputes: (transactionId?: string) => get<unknown[]>(`/compliance/disputes${query({ transactionId })}`),
  createDispute: (input: unknown) => post<unknown>("/compliance/disputes", input),
};
export const integrationsApi = {
  list: () => get<unknown[]>("/integrations"),
  get: (id: string) => get<unknown>(`/integrations/${encodeURIComponent(id)}`),
  update: (id: string, input: { status?: string; configuration?: Record<string, unknown> }) =>
    put<unknown>(`/integrations/${encodeURIComponent(id)}`, input),
  revoke: (id: string) => put<unknown>(`/integrations/${encodeURIComponent(id)}/revoke`, {}),
};
export const webhooksApi = {
  list: () => get<unknown[]>("/webhooks"),
  register: (input: { url: string; events: string[]; secret?: string }) => post<unknown>("/webhooks", input),
};
export const mcpApi = {
  credentials: () => get<unknown[]>("/mcp/credentials"),
  createCredential: (input: { name: string; scopes: string[]; expiresAt?: string }) =>
    post<unknown>("/mcp/credentials", input),
  rotateCredential: (id: string) => post<unknown>(`/mcp/credentials/${encodeURIComponent(id)}/rotate`, {}),
  executeCapability: (tool: string, input: { credentialId: string; scopes?: string[]; input?: Record<string, unknown> }) =>
    post<unknown>(`/mcp/capabilities/${encodeURIComponent(tool)}`, input),
};

export interface ReportSummary {
  listingsCount: number;
  requirementsCount: number;
  transactionsCount: number;
  completedTransactionsCount: number;
  collectionsCount: number;
  batchesCount: number;
  totalVolume: number;
  totalValue: number;
}
export const reportsApi = {
  summary: () => get<ReportSummary>("/reports/summary"),
};

/** Normalise the pagination shape returned by the NestJS paginate helper. */
export function asItems<T>(result: PageResult<T> | T[] | null | undefined): T[] {
  if (Array.isArray(result)) return result;
  if (!result) return [];
  if (Array.isArray(result.items)) return result.items;
  const legacy = result as unknown as { data?: T[] };
  return Array.isArray(legacy.data) ? legacy.data : [];
}
