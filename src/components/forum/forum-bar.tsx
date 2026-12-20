import Link from "next/link";
import { signOutAction } from "@/lib/forum/actions";
import { gate } from "@/lib/forum/session";

/** Sign-in state for the forum, shown at the top of every forum page. */
export async function ForumBar() {
  const ctx = await gate();
  const user = ctx?.user;
  return (
    <div className="fm-bar">
      <nav className="wrap fm-bar-in" aria-label="Forum">
        <Link href="/forum" className="fm-bar-title">Community forum</Link>
        <Link href="/community-rules" className="fm-bar-rules">Community rules</Link>
        <span className="fm-bar-gap" />
        {!ctx ? null : user ? (
          <>
            <span className="fm-who"><span className="sr">Signed in as </span><b>{user.displayName}</b>{user.isAdmin && <i className="fm-tag">Shop</i>}</span>
            {user.isAdmin && <Link href="/forum/moderation">Moderation</Link>}
            <Link href="/account">Account</Link>
            <form action={signOutAction}><button className="fm-linkbtn" type="submit">Log out</button></form>
          </>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/signup">Sign up</Link>
          </>
        )}
      </nav>
    </div>
  );
}

export function ForumOff() {
  return (
    <div className="wrap page">
      <header className="page-h">
        <h1>Community forum</h1>
        <p>The forum is not switched on yet. Please check back soon.</p>
      </header>
    </div>
  );
}
