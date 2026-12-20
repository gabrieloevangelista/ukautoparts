import { ChevronDown } from "lucide-react";
import type { Question } from "@/lib/faq";

export function Faq({ items }: { items: Question[] }) {
  return (
    <section className="panel block faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions about this part</h2>
      <div>
        {items.map((q, i) => (
          <details key={q.question} open={i === 0}>
            <summary>{q.question}<ChevronDown aria-hidden /></summary>
            <p>{q.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
