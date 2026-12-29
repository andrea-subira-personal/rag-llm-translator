import type { QualityViewData } from "@as-tra/bff/contract";
import { documentUrl } from "./documentService";
import { request } from "./httpClient";

export function getReport(id: string): Promise<QualityViewData> {
  return request(`${documentUrl(id)}/report`);
}
