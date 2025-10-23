import { trpc } from "@/lib/trpc";

export function useAuth() {
  const { data: user, isLoading } = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const logoutMutation = trpc.auth.logout.useMutation();

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout: () => {
      logoutMutation.mutate(undefined, {
        onSuccess: () => {
          window.location.href = "/login";
        },
      });
    },
  };
}

