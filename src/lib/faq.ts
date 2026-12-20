import type { Product } from "@/data/types";
import { PRICES_CHECKED } from "@/data/prices";
import { getEngine, getMake, getProduct, modelsFor } from "./catalogue";

export interface Question {
  question: string;
  answer: string;
}

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });
const SAFETY = ["brakes", "suspension-and-steering"];

/** Built from the catalogue, so answers always match the part. Delivery, returns and warranty wait for the shop's own terms. */
export function faqFor(p: Product): Question[] {
  const makes = list.format(p.makes.map((m) => getMake(m)!.name));
  const engines = p.engines.map((e) => getEngine(e)!.code);
  const cars = modelsFor(p);
  const universal = !p.models.length && !p.engines.length;

  const fit = universal
    ? `We supply it for ${makes}, matched to your car. Enter your registration, or send your VIN with the order, and we confirm the right version.`
    : `It is listed for ${cars.length} ${cars.length === 1 ? "model" : "models"} from ${makes}${engines.length ? `, with ${list.format(engines)} engines` : ""}. Enter your registration at the top of the page to check yours. We confirm it against your VIN before you pay.`;

  const coding = /coding|programming|registered/i.test(p.summary);
  return [
    { question: "Will it fit my car?", answer: fit },
    ...(coding ? [{ question: "Does it need coding to the car?", answer: "Yes. Book a garage with the right diagnostic equipment before you fit it, because the car may not work properly until the part is set up." }] : []),
    ...(p.replaceWith.length ? [{ question: "What should I change at the same time?", answer: `${list.format(p.replaceWith.map((s) => getProduct(s)!.name))}. Doing the work together saves paying for the same labour twice.` }] : []),
    {
      question: "Can I fit it myself?",
      answer: SAFETY.includes(p.category)
        ? "Only if you have the tools and experience. This part affects how the car stops or steers, so we recommend a qualified technician."
        : "It depends on your tools and experience. If you are not sure, ask a garage for a labour quote before you order.",
    },
    ...(p.price === null
      ? [{
          question: "Is this the final price?",
          answer: p.guide
            ? `No. It is a typical UK price for this kind of part, checked in ${PRICES_CHECKED}. The brand, the version for your car and availability change it, so we send a firm quote first.`
            : "We quote this part individually, because the price changes with your car and with availability.",
        }]
      : []),
    { question: "How do I order?", answer: "Add the part to your basket, fill in your details, delivery and payment method, and press Send order. WhatsApp opens with the order written for you. We check the fit and reply with price and availability. You pay nothing on this site." },
    { question: "Is the picture the exact part?", answer: "No. It is an illustration of the type of part. Ask for photos of the item in your order notes if you want to see it first." },
  ];
}
