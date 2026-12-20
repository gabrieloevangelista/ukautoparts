"use client";

import { CarFront, Search, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type FormEvent, Fragment, type KeyboardEvent, useId, useRef, useState } from "react";
import { vehicleStore } from "@/lib/store";
import { MIN_LETTERS, type Suggestion, suggest } from "@/lib/suggest";
import { useLookup } from "@/lib/use-lookup";
import { MakeLogo } from "./make-logo";

/** Bolds the start of each word that matches what was typed. */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.split(/[^a-z0-9]+/i).filter(Boolean);
  if (!words.length) return text;
  return text.split(new RegExp(`\\b(${words.join("|")})`, "gi")).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));
}

function Thumb({ item }: { item: Suggestion }) {
  if (item.make) return <MakeLogo make={item.make} />;
  if (item.image) return <Image src={`/pecas/${item.image}.webp`} alt="" width={44} height={44} />;
  return item.registration ? <CarFront /> : <Search />;
}

export function SearchBar() {
  const router = useRouter();
  const id = useId();
  const vehicle = vehicleStore.use();
  const { run } = useLookup();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const groups = open ? suggest(query, vehicle) : [];
  const items = groups.flatMap((g) => g.items);
  const typed = query.trim().length >= MIN_LETTERS;
  const expanded = open && (items.length > 0 || typed);
  const optionId = (item: Suggestion) => `${id}-${item.id}`;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const move = (next: number) => {
    setActive(next);
    if (items[next]) document.getElementById(optionId(items[next]))?.scrollIntoView({ block: "nearest" });
  };
  const choose = (item: Suggestion) => {
    setQuery(item.fill ?? "");
    close();
    input.current?.blur();
    if (item.registration) void run(item.registration);
    else if (item.href) router.push(item.href);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (items[active]) return choose(items[active]);
    if (!q) return input.current?.focus();
    // A full registration goes to the lookup, never into the address bar.
    if (groups[0]?.items[0].registration) return choose(groups[0].items[0]);
    close();
    input.current?.blur();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      // One extra stop, -1, returns to the typed text.
      const stops = items.length + 1;
      move(((active + 1 + (e.key === "ArrowDown" ? 1 : -1) + stops) % stops) - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (expanded) close();
      else setQuery("");
    }
  };

  return (
    <form className="search" role="search" onSubmit={submit} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}>
      <input
        ref={input} id="site-search" name="q" value={query} placeholder="Search part, engine or symptom" aria-label="Search parts"
        role="combobox" aria-expanded={expanded} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={items[active] && optionId(items[active])}
        autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" maxLength={80}
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKeyDown}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1); }}
      />
      {query && <button type="button" className="search-clear" aria-label="Clear search" onClick={() => { setQuery(""); setActive(-1); input.current?.focus(); }}><X /></button>}
      <button type="submit" className="search-go" aria-label="Search"><Search /></button>

      {/* Keeps focus in the field, so a click on the list does not close it first. */}
      <div className="suggest" hidden={!expanded} onMouseDown={(e) => e.preventDefault()}>
        <div id={`${id}-list`} role="listbox" aria-label="Suggestions">
          {groups.map((g, n) => (
            <div key={g.title} role="group" aria-labelledby={`${id}-g${n}`}>
              <div className="suggest-title" id={`${id}-g${n}`}>{g.title}</div>
              {g.items.map((item) => {
                const i = items.indexOf(item);
                return (
                  <div
                    key={item.id} id={optionId(item)} role="option" aria-selected={i === active} className="suggest-item"
                    onMouseMove={() => i !== active && setActive(i)} onClick={() => choose(item)}
                  >
                    <span className="suggest-thumb" aria-hidden><Thumb item={item} /></span>
                    <span className="suggest-label"><Highlight text={item.label} query={typed ? query : ""} /></span>
                    {item.fitsCar ? <span className="suggest-fit">Fits your car</span> : item.detail && <span className="suggest-detail">{item.detail}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {!items.length && <p>No matches for “{query.trim()}”. Try an engine code such as N55 or a chassis such as W176.</p>}
      </div>
      <span className="sr-only" role="status">{open && typed ? `${items.length || "No"} ${items.length === 1 ? "suggestion" : "suggestions"}` : ""}</span>
    </form>
  );
}
