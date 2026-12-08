import { useId, useRef, useState } from "react";
import css from "./Studio.module.css";

export function useDeleteDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const resolve = useRef<(accepted: boolean) => void>(undefined);
  const [title, setTitle] = useState("");
  const titleId = useId();
  function confirmDelete(name: string) {
    const element = dialog.current;
    if (!element || element.open) return Promise.resolve(false);
    setTitle(name.trim() || "Sem título");
    element.returnValue = "";
    element.showModal();
    return new Promise<boolean>((done) => {
      resolve.current = done;
    });
  }
  return {
    confirmDelete,
    deletionDialog: (
      <dialog
        data-ui
        className={css.dialog}
        aria-labelledby={titleId}
        ref={dialog}
        onClose={() => {
          resolve.current?.(dialog.current?.returnValue === "delete");
          resolve.current = undefined;
        }}
      >
        <h2 id={titleId}>Excluir “{title}”?</h2>
        <p>Esta ação não pode ser desfeita.</p>
        <form method="dialog">
          <button autoFocus value="cancel">
            Cancelar
          </button>
          <button className={css.danger} value="delete">
            Confirmar exclusão
          </button>
        </form>
      </dialog>
    ),
  };
}
