// Shapes returned by the backend's /public and /auth endpoints.

// How to draw a website photo's podium. svg null: the built-in CSS cylinder.
// color null: the SVG's own colours. offset: shoe height in % of the photo (+ is lower).
export type Podium = { svg: string | null; color: string | null; offset: number };

// podium: a website photo (cut-out) to show on a podium; normal photos have none.
export type Media = { type: "image" | "video"; url: string; thumb?: string; podium?: Podium | true | false };

export type Size = {
  size: string;
  in_stock: boolean;
  price: number;
  mrp: number | null;
  sku: string;
  ages: string[]; // age group ids of this size (children's footwear only)
};

// Age guide for children's footwear, e.g. { id: "2-5y", label: "2.5 – 5.5 years" }.
export type AgeGroup = { id: string; label: string };

export type Colour = {
  id: string; // "<group>--<colour>", also the id of that colour's card
  slug?: string; // readable name in the page address, e.g. "kats-supreme-18-purple"
  color: string;
  name?: string; // this colour's brand + article (a group can hold different articles)
  media: Media[];
  sizes: Size[];
  in_stock: boolean;
  price_min: number | null;
  price_max: number | null;
  mrp_min: number | null;
  mrp_max: number | null;
  price_min_mrp: number | null; // MRP of the cheapest size range
  age_groups: AgeGroup[];
};

type ProductBase = {
  id: string;
  name: string;
  group_name?: string; // the shop's name for the group, e.g. "SIMBA CHILD"; "" when ungrouped
  brand: string;
  article: string;
  category: string;
  tags: string[];
  in_stock: boolean;
  price_min: number | null;
  price_max: number | null;
  mrp_min: number | null;
  mrp_max: number | null;
  price_min_mrp: number | null; // MRP of the cheapest size range
  age_groups: AgeGroup[];
  is_new_arrival: boolean;
  is_top_selling: boolean;
};

// One card per colour. colors[0] is the card's own colour, then the article's other colours.
export type ProductCard = ProductBase & {
  group_id: string;
  slug?: string;
  colors: {
    id: string;
    slug?: string;
    color: string;
    image: string | null;
    thumb?: string | null; // small copy of the photo for cards (missing from older backends)
    podium?: Podium | true | false;
    in_stock: boolean;
  }[];
};

// The whole article (all colours); selected_color is the colour that was opened.
export type ProductDetail = ProductBase & { colors: Colour[]; selected_color: string };

export type ProductList = {
  total: number;
  page: number;
  limit: number;
  pages: number;
  items: ProductCard[];
};

export type Filters = {
  categories: string[];
  tags: string[];
  sizes: string[];
  ages: AgeGroup[];
  age_categories: string[]; // categories where the age filter applies
  ages_by_category?: Record<string, string[]>; // age ids in stock per category
  // Photos the owner chose for categories (missing from older backends).
  category_photos?: Record<string, { image: string; thumb?: string | null; podium: Podium | false }>;
  price: { min: number; max: number } | null;
};

// A home page poster. link_value is the category, tag or search word it opens.
export type Poster = {
  id: string;
  image: string;
  width: number;
  height: number;
  // Optional image for phones (missing from older backends).
  phone_image?: string | null;
  phone_width?: number | null;
  phone_height?: number | null;
  title: string;
  link_type: "none" | "all" | "category" | "tag" | "search";
  link_value: string;
};

export type Store = {
  name: string;
  map_url: string;
  lat: number;
  lng: number;
  hours: string | null;
};

export type StoreInfo = {
  name: string;
  whatsapp: string;
  stores: Store[];
  delivery: string;
};

export type Address = {
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  pincode: string;
};

export type User = {
  email: string;
  name: string;
  phone: string;
  address: Address | null;
  is_admin: boolean;
};

export type OrderItem = {
  footwear_id: string;
  group_id: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  mrp?: number;
  image?: string;
};

export type Order = {
  order_no: string;
  status: "NEW" | "CONFIRMED" | "DELIVERED" | "CANCELLED";
  items: OrderItem[];
  total: number; // items only
  delivery_charge?: number; // set by the shop after the confirmation call
  customer: { name: string; phone: string; email?: string };
  address: Address;
  note?: string;
  createdAt: string;
};
