import { createContext, useContext, useState, type ReactNode } from "react";
import { brand, gallery, requests, services } from "./content";
const useDemoState = () => ({
  requests: useState(requests),
  services: useState(services),
  gallery: useState(gallery),
  settings: useState({ ...brand, logo: "", highlight: true }),
});
const Context = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const value = useDemoState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Contexto de demonstração indisponível");
  return value;
}
