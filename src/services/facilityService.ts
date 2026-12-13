import { api } from "@/lib/api";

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

export const facilityService = {
  list: (organizationId?: string) =>
    api.get<{ data: Facility[] }>(
      `/facilities?organizationId=${organizationId ?? ""}`
    ),
};