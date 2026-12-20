import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, ShopDetails } from "@/components/legal-page";
import { SHOP } from "@/data/shop";

export const metadata: Metadata = { title: "Community rules" };

export default function CommunityRules() {
  return (
    <LegalPage title="Community rules" intro="How to behave in the community forum, how to report a problem, and what we do about it.">
      <h2>Who runs the forum</h2>
      <ShopDetails />

      <h2>House rules</h2>
      <ol>
        <li><b>Be civil.</b> Disagree with the idea, not the person. No abuse, harassment, threats or hate towards anyone because of who they are. Strong swearing is blocked automatically.</li>
        <li><b>Keep to cars.</b> Post in the forum for the car you are talking about. Tell people the year, engine and mileage so others can compare.</li>
        <li><b>Say what you saw.</b> Share your own experience. Do not present guesses as facts, and do not claim to be a qualified mechanic unless you are.</li>
        <li><b>No illegal content.</b> Nothing that is against the law in the UK, including threats, fraud, stolen goods, defeat devices that break emissions law, and anything that sexually exploits children.</li>
        <li><b>No spam or selling.</b> No adverts, links, web addresses, email addresses or phone numbers. If you want to point to something, describe it.</li>
        <li><b>Keep private things private.</b> Do not post other people&rsquo;s personal details, or your own registration number, address or phone number.</li>
        <li><b>Do not pretend.</b> Do not pretend to be the shop, a moderator or another person. Names that look official are not allowed.</li>
        <li><b>One account each.</b> Do not make new accounts to get round a ban or a limit.</li>
      </ol>
      <p>To keep spam out there are limits on how fast you can post: a short gap between posts, three new threads an hour and eight comments every ten minutes.</p>

      <h2>Not professional advice</h2>
      <p>Everything on the forum, including replies from the shop, is opinion and personal experience. It is not a diagnosis, and it is not safety advice. Braking, steering, suspension and engine faults can be dangerous. Have your car checked by a qualified mechanic before you act on anything you read here.</p>

      <h2 id="report">How to report a post</h2>
      <ul>
        <li>Log in and use the <b>Report</b> link beside the thread or comment. Choose a reason and tell us more if you can.</li>
        <li>If you cannot log in, or you want to report something you cannot find a link for, email us at {SHOP.email ? <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a> : <b>[email address to be confirmed]</b>} with the web address of the page and what is wrong.</li>
        <li>Anyone, logged in or not, can also write to us about illegal content at the same address.</li>
        <li>Reports you send from the forum go to the shop&rsquo;s moderation list. The administrator looks at each report, and we deal with anything that looks illegal or dangerous as quickly as we reasonably can.</li>
      </ul>

      <h2>What we do about it</h2>
      <ul>
        <li>We can hide a post, delete it, or close an account, with or without warning, when it breaks these rules or the law.</li>
        <li>A hidden comment shows as &ldquo;removed by a moderator&rdquo;, so replies still make sense. We do not publish who reported it.</li>
        <li>If you think we got it wrong, write to us at the address above, say which post and why, and we will look again and reply.</li>
        <li>If something may be a crime, we may tell the police.</li>
      </ul>

      <h2>The law on online forums</h2>
      <p>A community forum where people can read what other people post is a <b>user-to-user service</b> under the Online Safety Act 2023, which Ofcom regulates. In plain terms, that means we must take sensible steps to stop people meeting illegal content, take illegal content down quickly when we find out about it, give you an easy way to report it, and have a way to complain. This page and the report link are part of how we do that.</p>
      <p className="muted small">This is a draft for a solicitor to check. Before the forum goes live, have a solicitor confirm exactly which duties apply to a service of this size, complete the illegal-content risk assessment, and confirm the age limit and the wording of the terms.</p>

      <h2>More</h2>
      <p>See also the <Link href="/terms">terms and conditions</Link> (section 12 covers what you post), the <Link href="/privacy">privacy notice</Link> and the <Link href="/cookies">cookie policy</Link>.</p>
    </LegalPage>
  );
}
