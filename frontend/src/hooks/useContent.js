import { useEffect, useState } from "react";
import api from "../utils/api";

// One shared copy of the editable content (wallpapers, texts, login questions…).
let cache = null;
let inflight = null;
const listeners = new Set();

export function loadContent(force = false) {
  if (cache && !force) return Promise.resolve(cache);
  if (inflight && !force) return inflight;
  inflight = api
    .get("/content")
    .then((res) => {
      cache = res.data || {};
      listeners.forEach((fn) => fn(cache));
      return cache;
    })
    .catch(() => cache || {})
    .then((data) => {
      inflight = null;
      return data;
    });
  return inflight;
}

// const { content, loaded } = useSiteContent();
export function useSiteContent() {
  const [all, setAll] = useState(cache);
  useEffect(() => {
    listeners.add(setAll);
    loadContent().then(setAll);
    return () => listeners.delete(setAll);
  }, []);
  return { content: all || {}, loaded: all !== null };
}

// const facts = useContent("funFacts", []);
export function useContent(key, fallback) {
  const { content } = useSiteContent();
  return content[key] === undefined ? fallback : content[key];
}
