import { useLoading } from "@/contexts/LoadingContext";

/**
 * Hook for components to easily access the global loading state
 * Usage: const { setLoading } = useGlobalLoader();
 */
export const useGlobalLoader = () => {
  return useLoading();
};
