import { moderateAction } from "@/lib/forum/actions";

/** Hide, show again, or delete. Only rendered for the administrator, and checked again on the server. */
export function ModButtons({ kind, id, path, hidden }: { kind: "thread" | "comment"; id: string; path: string; hidden: boolean }) {
  const fields = (op: string) => (
    <>
      <input type="hidden" name="op" value={op} /><input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} /><input type="hidden" name="path" value={path} />
    </>
  );
  return (
    <div className="fm-mod" role="group" aria-label="Moderation">
      <form action={moderateAction}>{fields(hidden ? "unhide" : "hide")}<button type="submit" className="fm-linkbtn">{hidden ? "Show again" : "Hide"}</button></form>
      <details className="fm-del">
        <summary>Delete</summary>
        <form action={moderateAction}>{fields("delete")}<button type="submit" className="fm-danger">Delete for good</button></form>
      </details>
    </div>
  );
}
