import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, ShopDetails } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy notice" intro="What we do with your personal information, who sees it, and your rights under UK GDPR.">
      <h2>Who is responsible for your data</h2>
      <p>We are the controller of the personal information you give us.</p>
      <ShopDetails />

      <h2>What we collect, and why</h2>
      <table>
        <thead><tr><th>What</th><th>Why</th><th>Legal basis</th></tr></thead>
        <tbody>
          <tr><td>Name, email, phone, delivery address</td><td>To check your order, quote, take payment and deliver</td><td>Contract, or steps you ask us to take before one</td></tr>
          <tr><td>Registration number or VIN, and the car you chose</td><td>To check that parts fit</td><td>Contract, or steps before one</td></tr>
          <tr><td>Postcode</td><td>To fill in your town and road</td><td>Our legitimate interest in a quick, accurate checkout</td></tr>
          <tr><td>Order records and payment confirmations</td><td>Accounts and tax</td><td>Legal obligation</td></tr>
          <tr><td>Forum account: full name, phone number, email address, username and a password (stored only as a one-way hash by our login provider)</td><td>To create and secure your forum account, to email you the link that confirms it, and to contact you about your account or a report. Your full name, phone number and email are private: only we and our hosting provider can see them</td><td>Contract, to give you the forum you signed up for</td></tr>
          <tr><td>Forum posts: threads, comments, &ldquo;I have this too&rdquo; marks and reports you make</td><td>To run the forum, show your posts to other visitors, and keep it safe and lawful</td><td>Contract, and our legitimate interest in running and moderating the forum. Where the law requires us to deal with illegal content, legal obligation</td></tr>
          <tr><td>Your IP address, briefly, when you log in, sign up, post or report</td><td>To limit abuse, such as repeated login attempts and spam. It is held in memory and not stored with your posts</td><td>Our legitimate interest in keeping the forum secure</td></tr>
          <tr><td>Messages you send us</td><td>To answer you and deal with complaints</td><td>Contract, and our legitimate interest in keeping a record</td></tr>
        </tbody>
      </table>
      <p>We do not collect special category data, we do not make automated decisions about you, and we do not sell your data. We only send marketing messages if you have asked for them.</p>

      <h2>What stays in your browser</h2>
      <p>Your basket and the car you chose are kept in your browser&rsquo;s local storage so they are still there when you return. They never reach our server. If you log in to the forum, a login cookie is also kept in your browser. The details you type at checkout are held in memory while the page is open and are cleared when you leave or reload. See our <Link href="/cookies">cookie policy</Link>.</p>

      <h2>The community forum</h2>
      <ul>
        <li><b>What other people see.</b> Your username and everything you post is public. Anyone can read threads and comments, including people who are not logged in, and search engines may index them once the shop is live. Your full name, phone number and email address are never shown. Choose a username that does not identify you if you prefer.</li>
        <li><b>Who sees your private details.</b> Only we, and the provider that hosts the login and database, described below.</li>
        <li><b>Hosting.</b> The forum accounts and posts are stored with <b>Supabase</b>, which provides our login system and database. Supabase acts as our processor. The region where the data sits is chosen when the project is created and will be stated here: to be confirmed. Where data is stored outside the UK, the transfer is covered by the UK&rsquo;s data transfer rules.</li>
        <li><b>How long we keep it.</b> Your account and posts stay until you delete them or your account. Posts we hide or remove for breaking the rules, and the reports about them, are kept for up to 12 months so we can deal with appeals and complaints, unless the law requires longer. Reports that need no action are deleted after 12 months.</li>
        <li><b>Deleting your data.</b> You can delete your account yourself on your <Link href="/account">account page</Link>. That removes your account, your full name, phone number and email address, your threads, your comments and your &ldquo;I have this too&rdquo; marks. You can also ask us to do it using the contact details above. Reports you made about other people&rsquo;s posts stay, without your name.</li>
        <li><b>Cookies.</b> We set one strictly necessary login cookie. See our <Link href="/cookies">cookie policy</Link>. We use no analytics.</li>
      </ul>

      <h2>Who else receives it</h2>
      <ul>
        <li><b>WhatsApp (Meta).</b> When you press <b>Send order</b> your order, name, phone, email and address go into a WhatsApp message to us. WhatsApp and Meta handle messages under their own privacy terms.</li>
        <li><b>Supabase.</b> Hosts forum accounts and posts, as described under the community forum above.</li>
        <li><b>postcodes.io.</b> To fill in your town, our server sends your postcode to this free public service. We do not send your name or any other detail.</li>
        <li><b>Photon (OpenStreetMap data).</b> To suggest your road, our server sends the map location of your postcode, not your address.</li>
        <li><b>DVLA and DVSA.</b> If you look up a car by registration, our server sends the registration to these government services to get the make, model and year. We do not store the result.</li>
        <li><b>Payment providers and couriers.</b> Our payment provider and our couriers receive what they need to take payment and deliver. We name them in your quote.</li>
        <li><b>Professional advisers.</b> Accountants and solicitors, where needed, under a duty of confidentiality.</li>
      </ul>
      <p>Where one of these is outside the UK, the transfer is covered by the UK&rsquo;s data transfer rules.</p>

      <h2>How long we keep it</h2>
      <p>Orders and accounting records: for as long as the law requires, normally six years. Forum data: see the community forum section above. Messages and enquiries that do not become an order: no longer than needed to deal with them, and normally no more than 12 months.</p>

      <h2>Your rights</h2>
      <p>You can ask us to give you a copy of your data, correct it, delete it, restrict how we use it, move it to another provider, or stop using it where we rely on our legitimate interests. Deleting does not apply to records we must keep by law. Contact us using the details above. We reply within one month.</p>

      <h2>Complaints</h2>
      <p>If you are unhappy with how we use your data, tell us first. You can also complain to the Information Commissioner&rsquo;s Office at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">ico.org.uk</a> or on 0303 123 1113.</p>
    </LegalPage>
  );
}
