import Dexie, { type Table } from "dexie";
import { create } from "zustand";
import {
  checkSize,
  collect,
  parseProject,
  type Asset,
  type Project,
} from "../domain/project";
import { dataBlob, photo, readData } from "../domain/images";
type Stored = Omit<Project, "assets"> & {
  version?: number;
  assets: (Omit<Asset, "dataUrl"> & { blob: Blob })[];
};
const db = new Dexie("cultiva-studio-v1") as Dexie & {
  projects: Table<Stored, string>;
};
db.version(1).stores({ projects: "id,updatedAt" });
let pending = Promise.resolve();
let revision = 0;
const versions = new Map<string, number>();
const blobs = new WeakMap<Asset, Blob>();
function stored(p: Project) {
  return {
    ...p,
    assets: p.assets.map((a) => {
      const blob = blobs.get(a) || dataBlob(a);
      blobs.set(a, blob);
      return {
        id: a.id,
        mimeType: a.mimeType,
        width: a.width,
        height: a.height,
        blob,
      };
    }),
  };
}
export async function insertCopy(p: Project) {
  checkSize(p);
  await pending;
  await db.projects.add({ ...stored(p), version: 1 });
  versions.set(p.id, 1);
}
export async function settled() {
  await pending;
}
type State = {
  project?: Project;
  status: string;
  error: string;
  selected: string;
  writeError: string;
  mediaPending: number;
  mediaErrors: string[];
  drafts: Record<string, { value: string; message: string }>;
};
export const useStudio = create<State>(() => ({
  status: "",
  selected: "",
  error: "",
  writeError: "",
  mediaPending: 0,
  mediaErrors: [],
  drafts: {},
}));
export const set = useStudio.setState;
export function updateDraft(key: string, value: string, message?: string) {
  set(({ drafts }) => {
    const next = { ...drafts };
    if (message) next[key] = { value, message };
    else delete next[key];
    return { drafts: next };
  });
}
export function pendingEdits(state: State) {
  return (
    state.mediaPending > 0 ||
    Object.keys(state.drafts).length > 0 ||
    ["Salvando…", "Não foi possível salvar"].includes(state.status)
  );
}
export function save(p: Project) {
  const project = collect({ ...p, updatedAt: new Date().toISOString() });
  checkSize(project);
  parseProject(project);
  const token = ++revision;
  set({ project, status: "Salvando…" });
  pending = pending
    .then(async () => {
      const record = stored(project);
      const committed = await db.transaction("rw", db.projects, async () => {
        const last = await db.projects.get(project.id);
        const expected = versions.get(project.id);
        if ((last ? last.version || 0 : undefined) !== expected)
          throw Error("Projeto alterado em outra aba. Baixe um backup.");
        const version = (expected || 0) + 1;
        await db.projects.put({ ...record, version });
        return version;
      });
      versions.set(project.id, committed);
      if (token === revision)
        set({ status: "Salvo neste navegador", writeError: "" });
    })
    .catch((e) => {
      if (token === revision)
        set({
          status: "Não foi possível salvar",
          writeError:
            "A gravação falhou. Sua edição continua aberta. Baixe um backup. " +
            (e instanceof Error ? e.message : ""),
        });
    });
  return pending;
}
let mediaQueue = Promise.resolve();
export function queuePhotos(
  projectId: string,
  itemId: string | undefined,
  files: File[],
) {
  if (!files.length) return;
  set((s) => ({ mediaPending: s.mediaPending + files.length }));
  mediaQueue = mediaQueue.then(async () => {
    let attached = false;
    for (const file of files) {
      try {
        const asset = await photo(file);
        const project = useStudio.getState().project;
        if (project?.id !== projectId)
          throw Error("O projeto de destino foi fechado.");
        const withAsset = { ...project, assets: [...project.assets, asset] };
        if (!attached && !itemId) {
          await save({
            ...withAsset,
            meta: {
              ...project.meta,
              coverAssetId: asset.id,
              coverAlt: "",
              coverCredit: "",
            },
          });
        } else if (!attached && project.items.some((i) => i.id === itemId)) {
          await save({
            ...withAsset,
            items: project.items.map((i) =>
              i.id === itemId
                ? { ...i, assetId: asset.id, alt: "", credit: "" }
                : i,
            ),
          });
        } else {
          await save({
            ...withAsset,
            items: [
              ...project.items,
              {
                id: crypto.randomUUID(),
                title: file.name,
                hidden: false,
                assetId: asset.id,
              },
            ],
          });
        }
        attached = true;
      } catch (e) {
        set((s) => ({
          mediaErrors: [
            ...s.mediaErrors,
            file.name + " — " + (e as Error).message,
          ],
        }));
      } finally {
        set((s) => ({ mediaPending: s.mediaPending - 1 }));
      }
    }
  });
}
export async function list() {
  await pending;
  return (await db.projects.orderBy("updatedAt").reverse().toArray()).map(
    ({ id, meta, kind, updatedAt }) => ({
      id,
      title: meta.title,
      kind,
      updatedAt,
    }),
  );
}
export async function load(id: string) {
  await pending;
  const p = await db.projects.get(id);
  if (!p) throw Error("Projeto ausente na biblioteca.");
  const { version, assets: media, ...doc } = p;
  versions.set(id, version || 0);
  const assets = [];
  for (const { blob, ...a } of media) {
    const asset = { ...a, dataUrl: await readData(blob) };
    blobs.set(asset, blob);
    assets.push(asset);
  }
  return { ...doc, assets };
}
export async function remove(id: string) {
  await pending;
  await db.projects.delete(id);
}
