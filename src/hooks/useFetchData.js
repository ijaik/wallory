import { useState, useEffect, useCallback } from "react";
const UNSPLASH_MAX_PER_PAGE = 30;
const MIN_WALLPAPER_LONG_EDGE = 1200;
const MIN_ASPECT = 0.35;
const MAX_ASPECT = 2.85;
const TOPIC_ENDPOINT = "https://api.unsplash.com/topics/wallpapers/photos";
const SEARCH_ENDPOINT = "https://api.unsplash.com/search/photos";
const WALLPAPER_TERMS_RE = /\b(wallpapers?|backgrounds?)\b/i;
const isWallpaperSuitable = (photo) => {
  if (!photo?.id || !photo.urls?.regular || !photo.width || !photo.height)
    return false;
  const longEdge = Math.max(photo.width, photo.height);
  const ratio = photo.width / photo.height;
  return (
    longEdge >= MIN_WALLPAPER_LONG_EDGE &&
    ratio >= MIN_ASPECT &&
    ratio <= MAX_ASPECT
  );
};
const normalizePhotos = (payload) =>
  Array.isArray(payload) ? payload : payload?.results || [];
const shufflePhotos = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const buildSearchUrl = (query, page, perPage, orderBy, orientation, apiKey) => {
  const params = new URLSearchParams({
    query,
    page: String(page),
    per_page: String(perPage),
    order_by: orderBy,
    content_filter: "high",
    client_id: apiKey,
  });
  if (orientation) params.set("orientation", orientation);
  return `${SEARCH_ENDPOINT}?${params.toString()}`;
};
const buildTopicUrl = (page, perPage, orderBy, orientation, apiKey) => {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
    order_by: orderBy,
    client_id: apiKey,
  });
  if (orientation) params.set("orientation", orientation);
  return `${TOPIC_ENDPOINT}?${params.toString()}`;
};
async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Unable to load wallpapers (${response.status}${
        response.statusText ? ` ${response.statusText}` : ""
      }).`,
    );
  }
  return response.json();
}
export const useFetchData = (
  category,
  API_KEY,
  count = 50,
  orientation = "",
  options = {},
) => {
  const { randomize = false, enabled = true } = options;
  const searchCategory = category.trim();
  const scopeKey = `${searchCategory.toLowerCase()}|${orientation}|${count}|${randomize}`;
  const pagesPerBatch = Math.max(1, Math.ceil(count / UNSPLASH_MAX_PER_PAGE));
  const perPage = Math.min(UNSPLASH_MAX_PER_PAGE, count);
  const [requestState, setRequestState] = useState({
    scopeKey,
    startPage: 1,
    mode: "replace",
    nonce: 0,
  });
  const effectiveRequest =
    requestState.scopeKey === scopeKey
      ? requestState
      : { scopeKey, startPage: 1, mode: "replace", nonce: 0 };
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    const loadWallpapers = async () => {
      if (!searchCategory) {
        setData([]);
        setLoading(false);
        setLoadingMore(false);
        setHasMore(false);
        setError(null);
        return;
      }
      if (!API_KEY) {
        setData([]);
        setLoading(false);
        setLoadingMore(false);
        setHasMore(false);
        setError(
          "Unsplash API key is missing. Set VITE_UNSPLASH_API_KEY to load wallpapers.",
        );
        return;
      }
      const isAppend = effectiveRequest.mode === "append";
      if (isAppend) setLoadingMore(true);
      else {
        setData([]);
        setLoading(true);
        setHasMore(false);
      }
      setError(null);
      try {
        const normalizedCategory = searchCategory.toLowerCase();
        const baseStartPage =
          randomize && !isAppend && effectiveRequest.startPage === 1
            ? Math.floor(Math.random() * 3) + 1
            : effectiveRequest.startPage;
        const buildPageNumbers = (start) =>
          Array.from({ length: pagesPerBatch }, (_, idx) => start + idx);
        const fetchPagesWithQuery = async (getUrl, start = baseStartPage) => {
          const pages = buildPageNumbers(start);
          const payloads = await Promise.all(
            pages.map((pageNum) => fetchJson(getUrl(pageNum), signal)),
          );
          const rawItems = payloads.flatMap(normalizePhotos);
          const lastPayload = payloads[payloads.length - 1];
          const lastCount = normalizePhotos(lastPayload).length;
          const totalPages = Array.isArray(lastPayload)
            ? null
            : (lastPayload?.total_pages ?? null);
          const moreAvailable =
            totalPages !== null
              ? pages[pages.length - 1] < totalPages
              : lastCount >= perPage;
          return { rawItems, moreAvailable };
        };
        let result;
        if (
          normalizedCategory === "latest" ||
          normalizedCategory === "wallpapers"
        )
          result = await fetchPagesWithQuery((p) =>
            buildTopicUrl(p, perPage, "latest", orientation, API_KEY),
          );
        else if (normalizedCategory === "most popular")
          result = await fetchPagesWithQuery((p) =>
            buildTopicUrl(p, perPage, "popular", orientation, API_KEY),
          );
        else if (normalizedCategory === "trending")
          result = await fetchPagesWithQuery((p) =>
            buildSearchUrl(
              "wallpaper",
              p,
              perPage,
              "relevant",
              orientation,
              API_KEY,
            ),
          );
        else {
          const enrichedQuery = WALLPAPER_TERMS_RE.test(searchCategory)
            ? searchCategory
            : `${searchCategory} wallpaper`;
          result = await fetchPagesWithQuery((p) =>
            buildSearchUrl(
              enrichedQuery,
              p,
              perPage,
              "relevant",
              orientation,
              API_KEY,
            ),
          );
          if (
            randomize &&
            !isAppend &&
            baseStartPage > 1 &&
            result.rawItems.length === 0
          )
            result = await fetchPagesWithQuery(
              (p) =>
                buildSearchUrl(
                  enrichedQuery,
                  p,
                  perPage,
                  "relevant",
                  orientation,
                  API_KEY,
                ),
              1,
            );
          if (
            !isAppend &&
            effectiveRequest.startPage === 1 &&
            result.rawItems.length < Math.min(count, 10) &&
            enrichedQuery !== searchCategory
          ) {
            const broadResult = await fetchPagesWithQuery(
              (p) =>
                buildSearchUrl(
                  searchCategory,
                  p,
                  perPage,
                  "relevant",
                  orientation,
                  API_KEY,
                ),
              1,
            );
            if (broadResult.rawItems.length > result.rawItems.length)
              result = broadResult;
          }
        }
        if (signal.aborted) return;
        if (
          !isAppend &&
          !randomize &&
          effectiveRequest.startPage > 1 &&
          result.rawItems.length === 0
        ) {
          setRequestState({
            scopeKey,
            startPage: 1,
            mode: "replace",
            nonce: effectiveRequest.nonce + 1,
          });
          return;
        }
        const suitable = result.rawItems.filter(isWallpaperSuitable);
        const filtered =
          suitable.length > 0
            ? suitable
            : result.rawItems.filter((p) => p?.urls?.regular);
        const candidates = randomize ? shufflePhotos(filtered) : filtered;
        const dedupeBatch = (items) => {
          const map = new Map();
          for (const photo of items)
            if (!map.has(photo.id)) map.set(photo.id, photo);
          return Array.from(map.values()).slice(0, count);
        };
        if (isAppend) {
          setData((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const nextItems = [];
            for (const item of candidates) {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                nextItems.push(item);
              }
            }
            return [...prev, ...nextItems.slice(0, count)];
          });
        } else setData(dedupeBatch(candidates));
        setHasMore(result.moreAvailable);
      } catch (err) {
        if (err.name !== "AbortError")
          setError(err.message || "Failed to load wallpapers.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    };
    loadWallpapers();
    return () => controller.abort();
  }, [
    enabled,
    randomize,
    searchCategory,
    API_KEY,
    count,
    orientation,
    scopeKey,
    pagesPerBatch,
    perPage,
    effectiveRequest.startPage,
    effectiveRequest.mode,
    effectiveRequest.nonce,
  ]);
  const refetch = useCallback(() => {
    setRequestState((prev) => {
      const currentStart = prev.scopeKey === scopeKey ? prev.startPage : 1;
      const nextNonce = prev.scopeKey === scopeKey ? prev.nonce + 1 : 1;
      return {
        scopeKey,
        startPage: currentStart + pagesPerBatch,
        mode: "replace",
        nonce: nextNonce,
      };
    });
  }, [scopeKey, pagesPerBatch]);
  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    setRequestState((prev) => {
      const currentStart = prev.scopeKey === scopeKey ? prev.startPage : 1;
      const nextNonce = prev.scopeKey === scopeKey ? prev.nonce + 1 : 1;
      return {
        scopeKey,
        startPage: currentStart + pagesPerBatch,
        mode: "append",
        nonce: nextNonce,
      };
    });
  }, [loading, loadingMore, hasMore, scopeKey, pagesPerBatch]);
  return {
    data,
    loading: enabled ? loading : false,
    loadingMore,
    hasMore,
    error,
    refetch,
    loadMore,
  };
};