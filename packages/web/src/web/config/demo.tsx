import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialContent, requests } from "./content";
import { client } from "../lib/api";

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
  useEffect(() => {
    let active = true;
    Promise.all([client.listPublicServices(), client.listPublicGalleryItems()])
      .then(([services, gallery]) => {
        if (!active) return;
        if (services.length) value.services[1](services);
        if (gallery.length) value.gallery[1](gallery);
      })
      .catch(() => {
        // Keep the original public content available if the database is not configured yet.
      });
    return () => {
      active = false;
    };
  }, []);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Conteúdos do site indisponíveis");
  return value;
}
