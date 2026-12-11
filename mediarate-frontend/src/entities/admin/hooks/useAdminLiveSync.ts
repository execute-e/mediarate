import { getSocket, useSocketEvent } from "@/src/shared/api/socket";
import { QueryKey, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { AdminApi } from "../api/admin-api";
import { patchTargetPage } from "../lib/patch-targets";
import {
  ReportedTargetPage,
  ReportsChangedEvent,
  TargetsQuery,
  TargetSummary,
} from "../model/types";

const REFETCH_DELAY = 1000;

// * keeps every cached admin query in step with the server. mounted once,
// * around all admin pages
export function useAdminLiveSync() {
  const queryClient = useQueryClient();
  const stale = useRef(new Map<string, QueryKey>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // * collects keys and refetches them together. the timer isn't restarted by
  // * later events, so a steady stream of reports can't postpone it forever
  const refetchSoon = useCallback(
    (...keys: QueryKey[]) => {
      for (const key of keys) stale.current.set(JSON.stringify(key), key);

      timer.current ??= setTimeout(() => {
        timer.current = undefined;
        for (const queryKey of stale.current.values()) {
          queryClient.invalidateQueries({ queryKey });
        }
        stale.current.clear();
      }, REFETCH_DELAY);
    },
    [queryClient],
  );

  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    return () => {
      clearTimeout(timer.current);
      timer.current = undefined;
    };
  }, []);

  useSocketEvent<ReportsChangedEvent>("reports:changed", (event) => {
    const { targetType, targetId, counts } = event;
    const targetsKey = AdminApi.targetsKey(targetType);
    const summaryKey = AdminApi.summaryKey(targetType, targetId);

    // * an answer already on its way may be older than this event
    queryClient.cancelQueries({ queryKey: targetsKey });
    queryClient.cancelQueries({ queryKey: summaryKey });

    const cached = queryClient.getQueriesData<ReportedTargetPage>({
      queryKey: targetsKey,
    });
    for (const [key, page] of cached) {
      if (!page) continue;
      const { sort } = key.at(-1) as TargetsQuery;
      queryClient.setQueryData(key, patchTargetPage(page, event, sort));
    }
    queryClient.setQueryData<TargetSummary>(
      summaryKey,
      (summary) => summary && { ...summary, counts },
    );

    // * what a patch can't do: bring in a target from another page, apply the
    // * filters, load the new report itself
    refetchSoon(
      targetsKey,
      summaryKey,
      AdminApi.targetReportsKey(targetType, targetId),
      AdminApi.reportsKey(),
    );
  });

  useSocketEvent("appeals:changed", () => refetchSoon(AdminApi.appealsKey()));

  // * whatever happened while disconnected was never delivered
  useSocketEvent("connect", () => refetchSoon([AdminApi.baseKey]));
}
