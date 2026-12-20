/** A field real people never see. Bots fill it in, and the server then ignores the post. */
export function Honeypot() {
  return (
    <div className="fm-hp" aria-hidden="true">
      <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
