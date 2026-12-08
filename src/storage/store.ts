import Dexie, { type Table } from "dexie";
import { create } from "zustand";
import {
  checkSize,
  collect,
  type Asset,
  type Project,
} from "../domain/project";
import { dataBlob, readData } from "../domain/images";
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
};
export const useStudio = create<State>(() => ({
  status: "",
  selected: "",
  error: "",
}));
export const set = useStudio.setState;
export function save(p: Project) {
  const project = collect({ ...p, updatedAt: new Date().toISOString() });
  checkSize(project);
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
      if (token === revision) set({ status: "Salvo neste navegador" });
    })
    .catch((e) => {
      if (token === revision)
        set({
          status: "Não foi possível salvar",
          error:
            "A gravação falhou. Sua edição continua aberta. Baixe um backup. " +
            (e instanceof Error ? e.message : ""),
        });
    });
  return pending;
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
