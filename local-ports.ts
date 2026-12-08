import { loadEnv } from "vite";

export function localPorts(mode: string) {
  const env = loadEnv(mode, process.cwd(), "CULTIVA_");
  const app = Number(env.CULTIVA_PORT ?? "5173");
  if (!Number.isInteger(app) || app < 1024 || app > 55535) {
    throw new Error(
      "CULTIVA_PORT precisa ser uma porta inteira entre 1024 e 55535.",
    );
  }
  return { app, e2e: app + 10000 };
}
