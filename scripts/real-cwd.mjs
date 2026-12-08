import { realpathSync } from "node:fs";

// Os executores de teste devem resolver módulos pela raiz física da worktree.
process.chdir(realpathSync(process.cwd()));
