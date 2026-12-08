import { useEffect, useRef, useState } from "react";
import { dataBlob } from "../domain/images";
import type { Asset, Project } from "../domain/project";
import { Gallery } from "../render/Gallery";
export function Proof({
  p,
  selected,
  select,
  addImage,
}: {
  addImage: (id: string) => void;
  p: Project;
  selected?: string;
  select: (id: string) => void;
}) {
  const cache = useRef(new Map<Asset, string>());
  const [urls, setUrls] = useState<Map<string, string>>(new Map());
  useEffect(() => {
    const records = cache.current;
    const active = new Set(p.assets);
    let changed = records.size !== active.size;
    for (const [asset, url] of records) {
      if (!active.has(asset)) {
        URL.revokeObjectURL(url);
        records.delete(asset);
        changed = true;
      }
    }
    for (const asset of active) {
      if (!records.has(asset)) {
        records.set(asset, URL.createObjectURL(dataBlob(asset)));
        changed = true;
      }
    }
    if (changed)
      setUrls(new Map(Array.from(records, ([a, url]) => [a.id, url])));
  }, [p.assets]);
  useEffect(() => {
    const records = cache.current;
    return () => {
      for (const url of records.values()) URL.revokeObjectURL(url);
      records.clear();
    };
  }, []);
  return (
    <Gallery
      p={p}
      selected={selected}
      select={select}
      addImage={addImage}
      urls={urls}
    />
  );
}
