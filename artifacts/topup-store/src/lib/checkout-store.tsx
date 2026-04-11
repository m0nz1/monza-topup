import { createContext, useContext, useState, ReactNode } from "react";
import { Product, Denomination } from "@workspace/api-client-react/src/generated/api.schemas";

interface CheckoutState {
  product: Product | null;
  denomination: Denomination | null;
  targetId: string;
  targetServer: string;
  setCheckoutData: (data: { product: Product; denomination: Denomination; targetId: string; targetServer: string }) => void;
  clearCheckoutData: () => void;
}

const CheckoutContext = createContext<CheckoutState | undefined>(undefined);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [denomination, setDenomination] = useState<Denomination | null>(null);
  const [targetId, setTargetId] = useState("");
  const [targetServer, setTargetServer] = useState("");

  const setCheckoutData = (data: { product: Product; denomination: Denomination; targetId: string; targetServer: string }) => {
    setProduct(data.product);
    setDenomination(data.denomination);
    setTargetId(data.targetId);
    setTargetServer(data.targetServer);
  };

  const clearCheckoutData = () => {
    setProduct(null);
    setDenomination(null);
    setTargetId("");
    setTargetServer("");
  };

  return (
    <CheckoutContext.Provider value={{ product, denomination, targetId, targetServer, setCheckoutData, clearCheckoutData }}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return context;
}
