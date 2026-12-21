export type DonatePageContent = {
  eyebrow: string;
  title: string;
  greeting: string;
  holidayMessage: string;
  requestParagraph: string;
  qrImageUrl: string;
  qrImageAlt: string;
  qrCaption: string;
  howToGiveHeading: string;
  howToGiveBeforeEmail: string;
  emailLinkText: string;
  howToGiveAfterEmail: string;
  email: string;
  whySupportHeading: string;
  whySupportParagraph: string;
  accomplishmentsHeading: string;
  accomplishmentsIntro: string;
  accomplishments: string[];
  accomplishmentsOutro: string;
  otherWaysHeading: string;
  otherWaysIntro: string;
  otherWays: Array<{ label: string; description: string }>;
  closing: string;
  signoff: string;
  directorName: string;
  directorTitle: string;
  phoneDisplay: string;
  phone: string;
};

export const defaultDonatePageContent: DonatePageContent = {
  eyebrow: "Neighbors helping neighbors",
  title: "Donate",
  greeting: "Hello neighbors and friends,",
  holidayMessage: "I want to wish you all a safe and spirited holiday!",
  requestParagraph:
    "As you consider your year-end giving, we humbly ask that you include the La Conchita Community Organization (LCCO) in your plans. Even a small gift helps cover the activities and overhead expenses that keep our community running. The LCCO is a 501(c)(3) non-profit, so your donation is fully tax-deductible.",
  qrImageUrl: "/laconchita_qr_transparent.png",
  qrImageAlt: "QR code for La Conchita",
  qrCaption: "La Conchita QR code",
  howToGiveHeading: "How to give",
  howToGiveBeforeEmail: "Scan the QR code, or send us an ",
  emailLinkText: "email",
  howToGiveAfterEmail:
    ". We can accept a check or digital transfer, and a donation receipt will be generated for your tax records.",
  email: "admin@laconchitabeach.com",
  whySupportHeading: "Why your support matters",
  whySupportParagraph:
    "The LCCO exists to be a single point of contact for organizing and representing our beautiful and unique community. Our remote location on the coast gives us a special amount of autonomy and solitude, but it also leaves us largely on our own. Since the 2005 debris flow, the LCCO has represented La Conchita to much larger neighbors like Ventura County, Caltrans, and Union Pacific Railroad, while mixing business and pleasure to unify our community.",
  accomplishmentsHeading: "What we accomplished this year",
  accomplishmentsIntro: "It has been a very positive year for La Conchita:",
  accomplishments: [
    "Several neighbors worked hard to defend our town against an attempt to designate it a permanent evacuation zone.",
    "The annual sale and BBQ was, as always, great fun.",
    "Our annual beach clean-up took place on July 5.",
    "The Town debris collection and the Fall Pot Luck that followed, hosted at a new neighbor's home, was a blast.",
    "The Spark of Love toy drive wrapped up the year with a large pile of goodies for Fire Station 25 and the deserving children whose holidays will be a little brighter as a result.",
  ],
  accomplishmentsOutro:
    "We also can't forget the generous effort that goes into keeping the beach tunnel clean, the weeds out front under control, and our emergency preparedness supplies and pod ready to go. Thank you to all our LCCO volunteers and neighbors who make this possible.",
  otherWaysHeading: "Other ways to help",
  otherWaysIntro: "If a financial gift isn't your thing, there are other ways to support us:",
  otherWays: [
    {
      label: "Volunteer",
      description:
        "We're always looking to add people to our many committees, and even the smallest amount of time helps keep us moving in the right direction.",
    },
    {
      label: "Speak up",
      description:
        "Share your comments through the website or at the town meeting, held before the spring BBQ and Fall Pot Luck.",
    },
    {
      label: "Participate",
      description:
        "If nothing else, join us so we can all get to know each other and keep the small beach town vibe we all love.",
    },
  ],
  closing:
    "Thank you again for your support and for keeping La Conchita the amazingly interesting community we have always been.",
  signoff: "Happy Holidays,",
  directorName: "Jerry Nesnadny",
  directorTitle: "Director, LCCO",
  phoneDisplay: "805-836-1233",
  phone: "8058361233",
};

export function isDonatePageContent(value: unknown): value is DonatePageContent {
  if (!value || typeof value !== "object") return false;
  const content = value as Record<string, unknown>;
  const stringFields: Array<keyof DonatePageContent> = [
    "eyebrow",
    "title",
    "greeting",
    "holidayMessage",
    "requestParagraph",
    "qrImageUrl",
    "qrImageAlt",
    "qrCaption",
    "howToGiveHeading",
    "howToGiveBeforeEmail",
    "emailLinkText",
    "howToGiveAfterEmail",
    "email",
    "whySupportHeading",
    "whySupportParagraph",
    "accomplishmentsHeading",
    "accomplishmentsIntro",
    "accomplishmentsOutro",
    "otherWaysHeading",
    "otherWaysIntro",
    "closing",
    "signoff",
    "directorName",
    "directorTitle",
    "phoneDisplay",
    "phone",
  ];
  const imageUrl = content.qrImageUrl;

  return (
    stringFields.every((field) => typeof content[field] === "string") &&
    Array.isArray(content.accomplishments) &&
    content.accomplishments.length <= 30 &&
    content.accomplishments.every((item) => typeof item === "string") &&
    Array.isArray(content.otherWays) &&
    content.otherWays.length <= 20 &&
    content.otherWays.every(
      (item: unknown) =>
        item !== null &&
        typeof item === "object" &&
        "label" in item &&
        typeof item.label === "string" &&
        "description" in item &&
        typeof item.description === "string",
    ) &&
    typeof imageUrl === "string" &&
    ((imageUrl.startsWith("/") && !imageUrl.startsWith("//")) ||
      (() => {
        try {
          return ["http:", "https:"].includes(new URL(imageUrl).protocol);
        } catch {
          return false;
        }
      })()) &&
    typeof content.email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email) &&
    typeof content.phone === "string" &&
    /^[+\d().\-\s]+$/.test(content.phone)
  );
}
