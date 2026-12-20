import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { SHOP } from "@/data/shop";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function Returns() {
  const contact = SHOP.email || SHOP.phone || "the contact details on our terms page";
  return (
    <LegalPage title="Returns and refunds" intro="Your right to change your mind, and what to do if a part is faulty or wrong.">
      <h2>Changing your mind: 14 days</h2>
      <p>Under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013 you can cancel your order for any reason within 14 days of the day you receive the goods. You then have a further 14 days to send them back.</p>
      <ol>
        <li>Tell us you want to cancel. Contact us at {contact}, giving your name, your order and what you are returning. You may use the model cancellation form from the regulations, but you do not have to.</li>
        <li>Send the parts back to the address we give you, unused and in their original packaging.</li>
        <li>We refund the price of the goods and the standard delivery charge within 14 days of getting the goods back, or of you showing us proof that you sent them. We refund to the payment method you used.</li>
      </ol>
      <ul>
        <li><b>Return cost:</b> you pay the cost of sending the goods back, unless we agree otherwise. If the goods are faulty or not as described, we pay.</li>
        <li><b>Condition:</b> you are responsible for taking reasonable care of the goods. We may reduce your refund if they have been fitted, used or damaged beyond what is needed to check them.</li>
        <li><b>Not covered by the 14 days:</b> goods made or adjusted to your specification, and sealed goods that cannot be returned for health or hygiene reasons once opened. We tell you before you order if a part is in either group.</li>
      </ul>

      <h2>Faulty or wrongly described parts</h2>
      <p>Your rights under the Consumer Rights Act 2015 apply whatever this page says.</p>
      <ul>
        <li><b>Within 30 days:</b> you can reject faulty goods and get a full refund.</li>
        <li><b>Within 6 months:</b> if a fault appears, we assume it was there on delivery unless we can show otherwise. We repair or replace the part, and if that fails or cannot be done, you can have a refund or a price reduction.</li>
        <li><b>After 6 months:</b> you can still ask for a repair or replacement, but you may need to show the fault was there on delivery.</li>
        <li>If we sent the wrong part, or one that does not fit the car we confirmed it for, we collect or pay the return cost and refund you or send the right part.</li>
      </ul>

      <h2>Parts that do not fit</h2>
      <p>We check the fit before you pay, which is why we ask for your registration or VIN. If a part does not fit a car we checked it against, it is our mistake and we put it right. If it was ordered for a different car from the one you told us about, the normal 14-day rules apply.</p>

      <h2>Warranty</h2>
      <p>{SHOP.warranty || "Any manufacturer or shop warranty on a part is stated in your quote. It is in addition to your legal rights, not instead of them."}</p>

      <h2>How to contact us</h2>
      <p>Use the details on the <Link href="/terms">terms and conditions</Link> page. Please include your order details so we can find it quickly.</p>
    </LegalPage>
  );
}
