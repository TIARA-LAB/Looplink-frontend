import { api } from "@/lib/api";

export interface MaterialGrade {
  id: string;
  name: string;
  materialTypeId: string;
  description?: string;
}

export const materialGradeService = {
  list: (materialTypeId?: string) =>
    api.get<{ data: MaterialGrade[] }>(`/material-grades?materialTypeId=${materialTypeId ?? ""}`),
};