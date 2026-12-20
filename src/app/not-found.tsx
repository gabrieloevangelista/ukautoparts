import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page">
      <div className="panel empty">
        <h1>This page does not exist</h1>
        <p>The part or model may have moved. Search for it or browse the categories.</p>
        <Link href="/categories" className="btn plate-btn">Browse categories</Link>
      </div>
    </div>
  );
}
