import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLatestWorkoutPlan() {
  return useQuery({
    queryKey: [api.workoutPlans.getLatest.path],
    queryFn: async () => {
      const res = await fetch(api.workoutPlans.getLatest.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch workout plan");
      return api.workoutPlans.getLatest.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateWorkoutPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.workoutPlans.generate.path, {
        method: api.workoutPlans.generate.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        if (res.status === 404) throw new Error("Profile needed to generate plan");
        throw new Error("Failed to generate workout plan");
      }
      return api.workoutPlans.generate.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.workoutPlans.getLatest.path] }),
  });
}
