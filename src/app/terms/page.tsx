import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, ShopDetails } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Terms() {
  return (
    <LegalPage title="Terms and conditions" intro="How buying from us works, in plain English. These terms apply to orders from consumers in the United Kingdom.">
      <h2>1. Who we are</h2>
      <ShopDetails />

      <h2>2. How an order works</h2>
      <ol>
        <li>You choose parts, add your details and press <b>Send order</b>. That sends us an order request through WhatsApp. It is not yet a contract.</li>
        <li>We check that each part fits your car, using your registration or VIN where you gave one. We then reply with the fit, the final price, the delivery cost and time, and how to pay.</li>
        <li>A contract between you and us starts when we confirm your order and you accept our quote. If you pay by one of our payment methods, you agree to the quote when you pay.</li>
        <li>You pay nothing when you send the request. We never ask for card or bank details on this website.</li>
        <li>If a part does not fit, or we cannot supply it, we tell you and nothing is charged.</li>
      </ol>

      <h2>3. Prices</h2>
      <ul>
        <li>Prices marked <b>Typical UK price</b> are a guide to what these parts usually cost in the UK. They are not an offer. Our quote is the price you pay.</li>
        <li>Our quote shows the total price you pay, including VAT where it applies and any delivery charge, before you accept it.</li>
        <li>If we have made a pricing mistake, we tell you before we accept your order and you can choose to go ahead at the correct price or cancel.</li>
      </ul>

      <h2>4. Fit and compatibility</h2>
      <p>We list parts by chassis, model and engine code, and we check the fit before you pay. Part numbers, engine codes and options vary between model years. Giving us your registration or VIN is the best way to avoid a wrong part. Product images are illustrations and may differ from the part you receive. Car makes, model names and logos belong to their owners and are used only to show what a part fits.</p>

      <h2>5. Payment</h2>
      <p>We accept the payment methods shown at checkout: bank transfer, debit or credit card through a secure payment link, and PayPal. We send the payment details after we confirm your order. Parts are sent once payment has cleared.</p>

      <h2>6. Delivery</h2>
      <p>We tell you the delivery cost and the expected delivery time in your quote, before you pay. Unless we agree a date with you, we deliver within 30 days of the contract starting. Risk in the goods passes to you when you or someone you name takes delivery. Please check the parcel when it arrives and tell us quickly if it is damaged.</p>

      <h2>7. Your right to cancel</h2>
      <p>You can cancel within 14 days of receiving your goods and send them back. The full rules, and how to do it, are in our <Link href="/returns">returns and refunds policy</Link>.</p>

      <h2>8. Faulty or wrongly described goods</h2>
      <p>Goods must be of satisfactory quality, fit for their purpose and as described. Your legal rights under the Consumer Rights Act 2015 are not affected by these terms. In short: you can reject faulty goods for a full refund within 30 days, and after that we must repair or replace them where we can. Details are in our <Link href="/returns">returns and refunds policy</Link>.</p>

      <h2>9. Our responsibility</h2>
      <p>We are responsible for loss or damage you suffer that is a foreseeable result of us breaking these terms or failing to take reasonable care. We do not exclude or limit our liability for death or personal injury caused by our negligence, for fraud, or for anything else the law does not allow us to limit. We are not responsible for loss that was not foreseeable, or for loss caused by fitting a part that is not suited to your car after we advised you that it was not.</p>

      <h2>10. Fitting and safety</h2>
      <p>Many of these parts affect braking, steering and engine safety. Have them fitted by a competent mechanic. We do not accept liability for faults caused by incorrect fitting.</p>

      <h2>11. Your data</h2>
      <p>We use your details only to deal with your order. See our <Link href="/privacy">privacy notice</Link>.</p>

      <h2>12. Community forum and what you post</h2>
      <p>These terms also apply if you create a forum account or post on the community forum. Please read our <Link href="/community-rules">community rules</Link>.</p>
      <ul>
        <li><b>Your posts are yours.</b> You keep ownership of what you write. By posting, you give us a free, non-exclusive licence to store, display and show your post on this website for as long as it is there, and to make the copies we need to run the site. You confirm that you wrote it, or are allowed to post it, and that it breaks no law or anyone&rsquo;s rights.</li>
        <li><b>We may remove content.</b> We can hide or delete any post, and suspend or close any account, if it breaks the community rules, if we think it may be unlawful, or if someone reports it and we cannot be sure it is fine. We do not read posts before they appear, so we are not responsible for what other people write, but we act quickly when we are told about something unlawful. You can report any post with the <b>Report</b> link beside it.</li>
        <li><b>Opinion, not advice.</b> Posts, comments and replies, including those from the shop, are people&rsquo;s own experience and opinion. They are not professional, mechanical, medical, legal or safety advice, and they are not a diagnosis of your car. Fitting and repair advice is opinion only. Many of the parts we sell affect braking, steering and safety, so have any work done by a competent mechanic and do not rely on a forum post. Do not use the forum to get help in an emergency.</li>
        <li><b>Your account.</b> Keep your password private. You are responsible for what is posted from your account. You can delete your account at any time from your account page. You should be 18 or over to use the forum.</li>
        <li><b>The known-problem lists</b> are general information gathered from published sources and workshop experience. They are not a promise that your car has, or will have, any fault.</li>
        <li><b>The forum is a free extra.</b> We may change it, close it or take it offline. If we do, we will try to give notice. This does not affect your rights as a buyer.</li>
      </ul>

      <h2>13. Complaints and disputes</h2>
      <p>If something goes wrong, contact us first using the details above and we will try to put it right. These terms are governed by the law of England and Wales if you live there, of Scotland if you live there, and of Northern Ireland if you live there. You may bring a claim in the courts of the part of the UK where you live.</p>
    </LegalPage>
  );
}
