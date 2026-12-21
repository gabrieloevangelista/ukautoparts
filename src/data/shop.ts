/**
 * Everything the shop still has to decide lives here.
 * Leave a value empty and the site hides it or falls back to neutral wording.
 */
export const SHOP = {
  /** Trading name. Empty until the client confirms it. */
  name: "",
  /** Registered company name, if it differs from the trading name. */
  legalName: "",
  /** Path to the logo in /public, for example "/logo.svg". */
  logo: "",
  /** Receives the finished order from the basket and the quick form on the contact page, and nothing else. International format without "+", for example "447700900000". */
  whatsapp: "447845290063",
  email: "",
  phone: "",
  address: "",
  companyNumber: "",
  vatNumber: "",
  /** Warranty wording shown on the returns page. Leave empty to use the neutral default. */
  warranty: "",
  /** Ways to pay offered at checkout. A preference only: the site never takes card or bank details. */
  payments: [
    { name: "Bank transfer", note: "We send our account details" },
    { name: "Debit or credit card", note: "We send a secure payment link" },
    { name: "PayPal", note: "We send a PayPal request" },
  ],
};

export const SHOP_LABEL = SHOP.name || "Premium car parts";

/**
 * Number-plate lookup (DVLA and DVSA). Off until DVLA approves the API key.
 * While it is false the plate boxes and the "Add your car" button are hidden and customers choose their car by hand.
 * Set it to true once DVLA_API_KEY is in .env.local and in the host's settings. All the lookup code is still in place.
 */
export const PLATE_LOOKUP = false;
