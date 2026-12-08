import type { Project } from "../domain/project";
export function download(body: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function backup(p: Project) {
  download(
    JSON.stringify(p),
    (p.meta.title || "Projeto") + ".cultiva.json",
    "application/json",
  );
}
