"use client";

import { MapPin } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useState } from "react";
import { cleanPostcode, formatPostcode, isPostcode } from "@/lib/postcode";

interface Props {
  value: string;
  onChange: (postcode: string) => void;
  /** Called when the postcode is complete and real. */
  onFound: (place: { town: string; roads: string[] }) => void;
}

const ask = async (postcode: string, signal: AbortSignal) => {
  const r = await fetch("/api/postcode", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ postcode }), signal });
  return { status: r.status, data: (await r.json()) as { suggestions?: string[]; town?: string; roads?: string[] } };
};

export function PostcodeField({ value, onChange, onFound }: Props) {
  const id = useId();
  const [options, setOptions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [unknown, setUnknown] = useState(false);
  const clean = cleanPostcode(value);
  const expanded = open && options.length > 0;

  useEffect(() => {
    if (clean.length < 3) return;
    const control = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { status, data } = await ask(clean, control.signal);
        if (control.signal.aborted) return;
        setOptions(data.suggestions ?? []);
        setUnknown(status === 404 && isPostcode(clean));
        if (status === 200 && isPostcode(clean)) onFound({ town: data.town ?? "", roads: data.roads ?? [] });
      } catch {
        // Offline or slow: the field still works as plain text.
      }
    }, 180);
    return () => { clearTimeout(timer); control.abort(); };
    // onFound changes on every render of the form; only a new postcode should ask again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clean]);

  const change = (next: string) => {
    onChange(next);
    setUnknown(false);
    setActive(-1);
    if (cleanPostcode(next).length < 3) setOptions([]);
  };
  const choose = (postcode: string) => {
    change(postcode);
    setOptions([]);
    setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!expanded) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (e.key === "Enter" && options[active]) {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="postcode" onBlur={() => setOpen(false)}>
      <label htmlFor={id}>Delivery postcode</label>
      <input
        id={id} name="postcode" required value={value} placeholder="SW1A 1AA" autoComplete="postal-code" autoCapitalize="characters" spellCheck={false} maxLength={8}
        pattern="[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}" title="A full UK postcode, such as SW1A 1AA"
        role="combobox" aria-expanded={expanded} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined}
        aria-describedby={unknown ? `${id}-error` : undefined}
        onChange={(e) => {
          const { value: typed, selectionStart } = e.target;
          // Mask only at the end of the text, so editing the middle does not move the cursor.
          change(selectionStart === null || selectionStart >= typed.length ? formatPostcode(typed) : typed.toUpperCase());
          setOpen(true);
        }}
        onBlur={() => onChange(formatPostcode(value))} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Postcodes" hidden={!expanded} onMouseDown={(e) => e.preventDefault()}>
        {options.map((o, i) => (
          <li key={o} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseMove={() => i !== active && setActive(i)} onClick={() => choose(o)}><MapPin aria-hidden />{o}</li>
        ))}
      </ul>
      {unknown && <p className="field-error" id={`${id}-error`} role="alert">We could not find this postcode. Check it before you send.</p>}
    </div>
  );
}
