import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertWeightLog } from "@shared/schema";
import { z } from "zod";

export function useWeightLogs() {
  return useQuery({
    queryKey: [api.weightLogs.list.path],
    queryFn: async () => {
      const res = await fetch(api.weightLogs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch weight logs");
      return api.weightLogs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateWeightLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertWeightLog, "userId">) => {
      const validated = api.weightLogs.create.input.parse(data);
      const res = await fetch(api.weightLogs.create.path, {
        method: api.weightLogs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        throw new Error("Failed to log weight");
      }
      return api.weightLogs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.weightLogs.list.path] }),
  });
}
