import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialContent, requests } from "./content";
import { client } from "../lib/api";

// Keep the initial example content available while the API is offline. Once the API responds,
// its records are authoritative, including intentionally empty service or gallery lists.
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
    Promise.all([client.listPublicServices(), client.listPublicGalleryItems(), client.getPublicSiteContent()])
      .then(([services, gallery, siteContent]) => {
        if (!active) return;
        value.services[1](services);
        value.gallery[1](gallery);
        if (siteContent.company) value.settings[1](siteContent.company as typeof initialContent.settings);
        if (siteContent.home) value.home[1](siteContent.home as typeof initialContent.home);
        if (siteContent.about) value.about[1](siteContent.about as typeof initialContent.about);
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
