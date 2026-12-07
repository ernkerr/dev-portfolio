// What's on my Christmas list (/christmaslist). Prices are what each store
// showed on CHECKED; update them both when you check again. Each id is also
// the name of the file that marks it bought (src/app/api/christmaslist).

export const CHECKED = "Nov 28";

export type Wish = {
  id: string;
  brand?: string; // left out for an idea
  idea?: true; // no product picked yet: listed under "A few ideas"
  name: string;
  details: [string, string][]; // rows like ["Size", "MM"]
  price?: string; // left out, the page says to see the price in the store
  was?: string; // the regular price, when it's on sale
  url?: string; // left out, there's no store button
};

export const WISHES: Wish[] = [
  {
    id: "nuudii-tee-light",
    brand: "Nuudii",
    name: "Tee System Light",
    details: [
      ["Color", "Light"],
      ["Size", "MM"],
    ],
    price: "$54",
    url: "https://nuudiisystem.com/products/nuudii-tee-system-light?variant=39597825982522",
  },
  {
    id: "marcella-manhattan-black",
    brand: "Marcella",
    name: "Manhattan Sleeveless Top",
    details: [
      ["Color", "Black"],
      ["Size", "M, or S if M is sold out"],
    ],
    price: "$47.50",
    was: "$95",
    url: "https://www.marcellanyc.com/products/manhattan-sleeveless-top-black?collection=party-tops",
  },
  {
    id: "physical-phones-rotary",
    brand: "Physical Phones",
    name: "The Rotary",
    details: [],
    price: "$119",
    url: "https://physicalphones.com/products/the-rotary?variant=54262356672815",
  },
  {
    // TODO: the price (Etsy didn't open from where this was built)
    id: "etsy-on-air-lamp",
    brand: "Etsy",
    name: "On Air Sign Lamp",
    details: [],
    url: "https://www.etsy.com/listing/4492116301/on-air-sign-lamp-on-air-light-box",
  },
  {
    // TODO: the price (resparked.com didn't open from where this was built)
    id: "resparked-customizer",
    brand: "Resparked",
    name: "Customizer Engraving Pen",
    details: [],
    url: "https://resparked.com/products/customizer-gift",
  },
  {
    // TODO: the product's name, brand and price (a.co didn't open from
    // where this was built)
    id: "amazon-pick",
    brand: "Amazon",
    name: "My Amazon pick",
    details: [],
    url: "https://a.co/d/08KbaP9o",
  },
];

// Ideas without a product yet. Give one a url (and brand and price) once
// there is one, and drop idea: true to move it up with the rest.
WISHES.push(
  {
    id: "idea-chainmail-kit",
    idea: true,
    name: "Chainmail kit",
    details: [],
  },
  {
    id: "idea-crochet-kit",
    idea: true,
    name: "Crochet kit",
    details: [],
  },
  {
    id: "idea-photo-printer",
    idea: true,
    name: "Pocket photo printer",
    details: [
      ["Kind", "Prints little photos from an iPhone"],
      ["Paper", "Not too expensive to refill"],
    ],
  },
  {
    id: "idea-denim-trench",
    idea: true,
    name: "Denim trench coat",
    details: [],
  },
);

export const WISH_IDS = new Set(WISHES.map((w) => w.id));
