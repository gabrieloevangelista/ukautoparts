import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Cookie policy" };

export default function Cookies() {
  return (
    <LegalPage title="Cookie policy" intro="This site sets one kind of cookie, and only if you log in to the community forum. It uses no tracking. Here is what it stores.">
      <h2>Cookies</h2>
      <p>If you only browse and shop, we set no cookies. If you sign up or log in to the community forum, we set one cookie to keep you logged in:</p>
      <table>
        <thead><tr><th>Name</th><th>What it holds</th><th>Why</th><th>How long</th></tr></thead>
        <tbody>
          <tr><td><code>sb-…-auth-token</code></td><td>Your login session, as a secure token. It may be split into numbered parts. (Name differs if the forum runs on the local test store: <code>forum_session</code>.)</td><td>So you stay logged in as you move between pages</td><td>Up to 30 days, or until you log out</td></tr>
        </tbody>
      </table>
      <p>This cookie is strictly necessary to give you the logged-in service you asked for, so the Privacy and Electronic Communications Regulations (PECR) do not require your consent, and we show no cookie banner. It is not used for analytics, advertising or tracking. We do not use analytics, advertising, social media or other tracking tools. Logging out removes the cookie.</p>

      <h2>Local storage</h2>
      <p>We use your browser&rsquo;s local storage for two things you ask for, so they are still there on your next visit:</p>
      <table>
        <thead><tr><th>Name</th><th>What it holds</th><th>Why</th></tr></thead>
        <tbody>
          <tr><td><code>shop.basket</code></td><td>The parts in your basket</td><td>So your basket survives a reload</td></tr>
          <tr><td><code>shop.vehicle</code></td><td>The car you chose, and its registration if you gave one</td><td>So we can show parts that fit your car</td></tr>
        </tbody>
      </table>
      <p>This storage is strictly necessary to give you the service you asked for, so the Privacy and Electronic Communications Regulations (PECR) do not require your consent. It stays on your device and is not sent to us. You can clear it at any time in your browser settings, or by removing the parts and your car on the site.</p>

      <h2>Other websites</h2>
      <p>When you press <b>Send order</b>, WhatsApp opens. WhatsApp and Meta have their own cookie and privacy policies. Fonts and images on this site are served from the site itself, not from a third party.</p>

      <h2>If this changes</h2>
      <p>If we add anything that needs your consent, such as analytics, we will ask first with a clear accept and reject choice, switch nothing on until you accept, and update this page. See also our <Link href="/privacy">privacy notice</Link>.</p>
    </LegalPage>
  );
}
