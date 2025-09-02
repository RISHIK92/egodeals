import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const useAuth = (redirectTo = "/login") => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/check-auth`,
          {
            credentials: "include",
          }
        );

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          if (redirectTo) {
            router.push(redirectTo);
          }
        }
      } catch (error) {
        // Silently handle auth check failures - expected for non-logged-in users
        setIsAuthenticated(false);
        if (redirectTo) {
          router.push(redirectTo);
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router, redirectTo]);

  return { isAuthenticated, isLoading };
};

export const requireAuth = (Component) => {
  return function AuthenticatedComponent(props) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return null; // useAuth hook will handle the redirect
    }

    return <Component {...props} />;
  };
};

export const checkAuthStatus = async () => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/check-auth`,
      {
        credentials: "include",
      }
    );
    return response.ok;
  } catch (error) {
    // Silently handle auth check failures
    return false;
  }
};
