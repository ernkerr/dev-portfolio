// What's on my Christmas list (/christmaslist). Prices are what each store
// showed on CHECKED; update them both when you check again. Each id is also
// the name of the file that marks it bought (src/app/api/christmaslist).

export const CHECKED = "Nov 28";

export type Wish = {
  id: string;
  brand: string;
  name: string;
  details: [string, string][]; // rows like ["Size", "MM"]
  price?: string; // left out, the page says to see the price in the store
  was?: string; // the regular price, when it's on sale
  url: string;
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
    // TODO: the product's name, brand and price (a.co didn't open from
    // where this was built)
    id: "amazon-pick",
    brand: "Amazon",
    name: "My Amazon pick",
    details: [],
    url: "https://a.co/d/08KbaP9o",
  },
];

export const WISH_IDS = new Set(WISHES.map((w) => w.id));
