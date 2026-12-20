import { ForumBar } from "@/components/forum/forum-bar";

// Reads the signed-in person and the environment on every request, so it must never be prerendered.
export const dynamic = "force-dynamic";

export default function ForumLayout({ children }: { children: React.ReactNode }) {
  return (<><ForumBar />{children}</>);
}
