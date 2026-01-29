import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useLatestMealPlan() {
  return useQuery({
    queryKey: [api.mealPlans.getLatest.path],
    queryFn: async () => {
      const res = await fetch(api.mealPlans.getLatest.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch meal plan");
      return api.mealPlans.getLatest.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateMealPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.mealPlans.generate.path, {
        method: api.mealPlans.generate.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        if (res.status === 404) throw new Error("Profile needed to generate plan");
        throw new Error("Failed to generate meal plan");
      }
      return api.mealPlans.generate.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.mealPlans.getLatest.path] }),
  });
}
