import { api } from "@/lib/api";

export interface MaterialType {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export const materialTypeService = {
  list: () => api.get<{ data: MaterialType[] }>("/material-types"),
};