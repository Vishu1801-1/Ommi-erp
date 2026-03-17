import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PortalUser {
  id: string;
  customerId: string;
  username: string;
  name: string;
  email: string;
}

export function usePortalAuth() {
  const [, setLocation] = useLocation();

  const { data: portalUser, isLoading, error } = useQuery<PortalUser | null>({
    queryKey: ["/api/portal/session"],
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (!isLoading && !portalUser && !error) {
      setLocation("/portal/login");
    }
    if (error) {
      setLocation("/portal/login");
    }
  }, [portalUser, isLoading, error, setLocation]);

  const logout = async () => {
    try {
      await apiRequest("POST", "/api/portal/logout");
      queryClient.invalidateQueries({ queryKey: ["/api/portal/session"] });
      queryClient.clear();
      setLocation("/portal/login");
    } catch (e) {
      setLocation("/portal/login");
    }
  };

  return {
    portalUser,
    isLoading,
    isAuthenticated: !!portalUser,
    logout,
  };
}
