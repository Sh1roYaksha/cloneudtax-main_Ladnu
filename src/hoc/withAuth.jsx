"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation"; // corrected from 'next/navigation'
import { useAuth } from "@/context/authContext";

const withAuth = (WrappedComponent) => {
  const WithAuthComponent = (props) => {
    const router = useRouter();
    const { isAuthenticated } = useAuth();

    return <WrappedComponent {...props} />;
  };

  WithAuthComponent.displayName = `WithAuth(${
    WrappedComponent.displayName || WrappedComponent.name || "Component"
  })`;

  return WithAuthComponent;
};

export default withAuth;
