import { createContext, useContext, useState, type ReactNode } from "react";
import { initialContent, requests } from "./content";

// SiteContent defines the shared data shape. This provider is the in-memory adapter;
// no server, storage or publication is involved when a field is updated.
const useSiteState = () => ({
  requests: useState(requests),
  services: useState(initialContent.services),
  gallery: useState(initialContent.gallery),
  settings: useState(initialContent.settings),
  home: useState(initialContent.home),
  about: useState(initialContent.about),
});
const Context = createContext<ReturnType<typeof useSiteState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const value = useSiteState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Conteúdos do site indisponíveis");
  return value;
}
