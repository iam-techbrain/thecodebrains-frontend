"use client";

import React, { createContext, useContext } from "react";
import { useRouter } from "next/navigation";

export type LeadModalOptions = {
  title?: string;
  source?: string;
  planName?: string;
  defaultNote?: string;
};

type LeadContextType = {
  openLeadModal: (options?: LeadModalOptions) => void;
  closeLeadModal: () => void;
};

const LeadContext = createContext<LeadContextType | undefined>(undefined);

export function LeadModalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const openLeadModal = () => {
    router.push("/contact");
  };

  const closeLeadModal = () => {};

  return (
    <LeadContext.Provider value={{ openLeadModal, closeLeadModal }}>
      {children}
    </LeadContext.Provider>
  );
}

export function useLeadModal() {
  const context = useContext(LeadContext);
  if (!context) {
    throw new Error("useLeadModal must be used within a LeadModalProvider");
  }
  return context;
}
