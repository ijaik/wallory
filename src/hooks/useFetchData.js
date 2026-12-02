import { useState, useEffect, useCallback } from "react";
const LATEST_QUERIES = ["moon", "sunset", "universe"];
const SPECIAL_CATEGORIES = ["latest", "trending", "most popular"];
export const useFetchData = (category, API_KEY, count = 50) => {
  const searchCategory = category.trim();
  const isSpecialCategory = SPECIAL_CATEGORIES.includes(
    searchCategory.toLowerCase(),
  );
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const fetchData = useCallback(
    async (signal) => {
      if (!searchCategory) {
        setData([]);
        setLoading(false);
        setError(null);
        return;
      }
      if (!API_KEY) {
        setData([]);
        setLoading(false);
        setError(
          "Unsplash API key is missing. Set VITE_UNSPLASH_API_KEY to load wallpapers.",
        );
        return;
      }
      const queries = isSpecialCategory ? LATEST_QUERIES : [searchCategory];
      const orderBy =
        isSpecialCategory &&
        (searchCategory.toLowerCase() === "latest" ||
          searchCategory.toLowerCase() === "trending")
          ? "latest"
          : "relevant";
      setData([]);
      setLoading(true);
      setError(null);
      try {
        const responses = await Promise.all(
          queries.map(async (query) => {
            const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
              query,
            )}&per_page=${count}&page=1&order_by=${orderBy}&client_id=${API_KEY}`;
            const response = await fetch(url, { signal });
            if (!response.ok)
              throw new Error(
                `Unable to load wallpapers (${response.status}${
                  response.statusText ? ` ${response.statusText}` : ""
                }).`,
              );
            return response.json();
          }),
        );
        let allPhotos = [];
        if (isSpecialCategory) {
          responses.forEach((result) => {
            if (result.results) allPhotos.push(...result.results);
          });
          const uniquePhotosMap = new Map();
          allPhotos.forEach((photo) => {
            if (!uniquePhotosMap.has(photo.id))
              uniquePhotosMap.set(photo.id, photo);
          });
          allPhotos = Array.from(uniquePhotosMap.values());
          switch (searchCategory.toLowerCase()) {
            case "latest":
              allPhotos.sort(
                (a, b) => new Date(b.created_at) - new Date(a.created_at),
              );
              break;
            case "trending":
            case "most popular":
              allPhotos.sort((a, b) => b.likes - a.likes);
              break;
          }
          allPhotos = allPhotos.slice(0, count);
        } else if (responses[0]?.results)
          allPhotos = responses[0].results.slice(0, count);
        setData(allPhotos);
      } catch (err) {
        if (err.name !== "AbortError")
          setError(err.message || "Failed to load wallpapers.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [searchCategory, API_KEY, isSpecialCategory, count],
  );
  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData, refetchTrigger]);
  const refetch = useCallback(() => {
    setRefetchTrigger((prev) => prev + 1);
  }, []);
  return { data, loading, error, refetch };
};