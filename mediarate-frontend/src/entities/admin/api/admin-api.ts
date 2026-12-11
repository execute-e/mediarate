import { nestApi } from "@/src/shared/api/instances/nest-api";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
} from "@tanstack/react-query";
import { ADMIN_PAGE_SIZE, ADMIN_REFETCH_INTERVAL } from "../const/admin-const";
import {
  AdminAppealPage,
  AdminReportPage,
  AppealsQuery,
  ReportedTargetPage,
  ReportsQuery,
  ReportTargetType,
  TargetReportsPage,
  TargetsQuery,
  TargetSummary,
} from "../model/types";

// * the moderation queue changes all the time, a cached answer is old right away
const LIVE = { staleTime: 0, refetchInterval: ADMIN_REFETCH_INTERVAL };

export const AdminApi = {
  baseKey: "admin",
  reportsKey: () => [AdminApi.baseKey, "reports"] as const,
  targetsKey: (type: ReportTargetType) =>
    [AdminApi.baseKey, "targets", type] as const,
  summaryKey: (type: ReportTargetType, id: string) =>
    [AdminApi.baseKey, "summary", type, id] as const,
  targetReportsKey: (type: ReportTargetType, id: string) =>
    [AdminApi.baseKey, "target-reports", type, id] as const,
  appealsKey: () => [AdminApi.baseKey, "appeals"] as const,

  reportsQueryOptions: (query: ReportsQuery) =>
    queryOptions({
      queryKey: [...AdminApi.reportsKey(), query],
      queryFn: () =>
        nestApi.get<AdminReportPage>(
          BACKEND_ROUTES.adminReports({ ...query, limit: ADMIN_PAGE_SIZE }),
        ),
      placeholderData: keepPreviousData,
      ...LIVE,
    }),
  targetsQueryOptions: (type: ReportTargetType, query: TargetsQuery) =>
    queryOptions({
      // * the query goes last: the live sync reads the sort order from it
      queryKey: [...AdminApi.targetsKey(type), query],
      queryFn: () =>
        nestApi.get<ReportedTargetPage>(
          BACKEND_ROUTES.adminTargets(type, {
            ...query,
            limit: ADMIN_PAGE_SIZE,
          }),
        ),
      placeholderData: keepPreviousData,
      ...LIVE,
    }),
  summaryQueryOptions: (type: ReportTargetType, id: string) =>
    queryOptions({
      queryKey: AdminApi.summaryKey(type, id),
      queryFn: () =>
        nestApi.get<TargetSummary>(BACKEND_ROUTES.adminTarget(type, id)),
      // * deleted by its owner: asking again won't bring it back
      retry: (count, error) =>
        !(error instanceof ApiError && error.status === 404) && count < 2,
      ...LIVE,
    }),
  targetReportsInfiniteQueryOptions: (type: ReportTargetType, id: string) =>
    infiniteQueryOptions({
      queryKey: AdminApi.targetReportsKey(type, id),
      queryFn: ({ pageParam }) =>
        nestApi.get<TargetReportsPage>(
          BACKEND_ROUTES.adminTargetReports(type, id, {
            cursor: pageParam,
            limit: ADMIN_PAGE_SIZE,
          }),
        ),
      initialPageParam: null as string | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor,
      staleTime: 0,
    }),
  appealsQueryOptions: (query: AppealsQuery) =>
    queryOptions({
      queryKey: [...AdminApi.appealsKey(), query],
      queryFn: () =>
        nestApi.get<AdminAppealPage>(
          BACKEND_ROUTES.adminAppeals({ ...query, limit: ADMIN_PAGE_SIZE }),
        ),
      placeholderData: keepPreviousData,
      ...LIVE,
    }),
};

export async function resolveReport(id: string, action: "accept" | "reject") {
  return nestApi.post<void>(BACKEND_ROUTES.adminResolveReport(id, action));
}

export async function rejectAllReports(type: ReportTargetType, id: string) {
  return nestApi.post<void>(BACKEND_ROUTES.adminRejectAllReports(type, id));
}

export async function resolveAppeal(id: string, action: "approve" | "reject") {
  return nestApi.post<void>(BACKEND_ROUTES.adminResolveAppeal(id, action));
}
