// BharatSearch sample data — a fictional Indian e-commerce catalogue plus
// help/FAQ entries. Everything is embedded here so the app works from
// file:// and GitHub Pages with no network calls. All brands, products,
// prices and policies are invented for demonstration.

export const PRODUCTS = [
  // ---- Footwear -----------------------------------------------------------
  { id: "f1", kind: "product", name: "Velocity Running Shoes", brand: "StrideX", category: "footwear", price: 1499, colours: ["red"], rating: 4.4, tags: ["shoes", "sneakers", "running", "sports", "lal", "jute", "daud"], description: "Lightweight mesh running shoes with cushioned sole for daily training." },
  { id: "f2", kind: "product", name: "Trail Sneakers", brand: "StrideX", category: "footwear", price: 1999, colours: ["white"], rating: 4.3, tags: ["sneakers", "shoes", "trail", "safed", "jute"], description: "Grip-sole trail sneakers for weekend hikes and rough paths." },
  { id: "f3", kind: "product", name: "Court Sneakers", brand: "KhelPro", category: "footwear", price: 2499, colours: ["blue"], rating: 4.5, tags: ["sneakers", "shoes", "court", "sports", "neela", "jute"], description: "Court sneakers with ankle support for badminton and tennis." },
  { id: "f4", kind: "product", name: "Leather Sandals", brand: "Aaranya", category: "footwear", price: 899, colours: ["brown"], rating: 4.2, tags: ["sandal", "sandals", "chappal", "leather", "bhura"], description: "Hand-stitched leather sandals that soften with wear." },
  { id: "f5", kind: "product", name: "Daily Slippers", brand: "UrbanNest", category: "footwear", price: 499, colours: ["grey"], rating: 4.0, tags: ["slipper", "slippers", "chappal", "daily", "ghar"], description: "Soft everyday slippers for home and quick errands." },
  { id: "f6", kind: "product", name: "Flex Walking Shoes", brand: "StrideX", category: "footwear", price: 1299, colours: ["black"], rating: 4.4, tags: ["shoes", "walking", "kala", "jute", "comfort"], description: "Flexible walking shoes for morning walks and long days on foot." },
  { id: "f7", kind: "product", name: "Cricket Spikes", brand: "KhelPro", category: "footwear", price: 2799, colours: ["green"], rating: 4.6, tags: ["shoes", "cricket", "sports", "spikes", "hara", "khel"], description: "Cricket spikes with reinforced toe for turf and matting wickets." },
  { id: "f8", kind: "product", name: "Kolhapuri Chappal", brand: "Aaranya", category: "footwear", price: 1199, colours: ["brown"], rating: 4.5, tags: ["chappal", "sandal", "traditional", "ethnic", "bhura"], description: "Traditional Kolhapuri chappal in vegetable-tanned leather." },
  { id: "f9", kind: "product", name: "Court Classic Sneakers", brand: "StrideX", category: "footwear", price: 1799, colours: ["red", "white"], rating: 4.3, tags: ["sneakers", "shoes", "classic", "lal", "safed", "jute"], description: "Retro court sneakers in a red-and-white colourway." },
  { id: "f10", kind: "product", name: "Monsoon Sandals", brand: "UrbanNest", category: "footwear", price: 699, colours: ["black"], rating: 4.1, tags: ["sandal", "sandals", "chappal", "waterproof", "monsoon", "kala", "baarish"], description: "Waterproof monsoon sandals with quick-dry straps." },

  // ---- Clothing -----------------------------------------------------------
  { id: "c1", kind: "product", name: "Cotton Kurta", brand: "RangRiti", category: "clothing", price: 799, colours: ["white"], rating: 4.3, tags: ["kurta", "cotton", "ethnic", "men", "safed", "kapde"], description: "Breathable cotton kurta for everyday and festive wear." },
  { id: "c2", kind: "product", name: "Festive Silk Kurta", brand: "DesiThread", category: "clothing", price: 1299, colours: ["maroon"], rating: 4.5, tags: ["kurta", "silk", "festive", "ethnic", "men", "kapde", "shaadi"], description: "Silk-blend festive kurta with woven border." },
  { id: "c3", kind: "product", name: "Printed Sari", brand: "RangRiti", category: "clothing", price: 1499, colours: ["pink"], rating: 4.4, tags: ["sari", "saree", "printed", "women", "gulabi", "kapde"], description: "Floral printed sari with matching blouse piece." },
  { id: "c4", kind: "product", name: "Slim Jeans", brand: "DesiThread", category: "clothing", price: 1199, colours: ["blue"], rating: 4.2, tags: ["jeans", "denim", "pant", "men", "neela", "kapde"], description: "Stretch slim jeans in washed indigo denim." },
  { id: "c5", kind: "product", name: "Graphic T-Shirt", brand: "UrbanNest", category: "clothing", price: 499, colours: ["black"], rating: 4.1, tags: ["tshirt", "tee", "graphic", "kala", "kapde"], description: "Cotton graphic tee with a city-skyline print." },
  { id: "c6", kind: "product", name: "Handloom Sari", brand: "Aaranya", category: "clothing", price: 1899, colours: ["yellow"], rating: 4.6, tags: ["sari", "saree", "handloom", "women", "peela", "kapde"], description: "Handloom cotton sari in marigold yellow." },
  { id: "c7", kind: "product", name: "Checked Shirt", brand: "DesiThread", category: "clothing", price: 899, colours: ["white", "green"], rating: 4.2, tags: ["shirt", "checked", "men", "safed", "hara", "kapde"], description: "Checked casual shirt, white with green checks." },
  { id: "c8", kind: "product", name: "Anarkali Dress", brand: "RangRiti", category: "clothing", price: 2199, colours: ["red"], rating: 4.5, tags: ["dress", "anarkali", "ethnic", "women", "lal", "kapde", "shaadi"], description: "Flared Anarkali dress with embroidered yoke." },
  { id: "c9", kind: "product", name: "Winter Jacket", brand: "UrbanNest", category: "clothing", price: 2499, colours: ["black"], rating: 4.4, tags: ["jacket", "winter", "sardi", "kala", "kapde"], description: "Padded winter jacket with fleece-lined hood." },
  { id: "c10", kind: "product", name: "Kurta Set", brand: "DesiThread", category: "clothing", price: 999, colours: ["blue"], rating: 4.3, tags: ["kurta", "set", "ethnic", "women", "neela", "kapde"], description: "Kurta with palazzo and dupatta, ready-to-wear set." },

  // ---- Electronics --------------------------------------------------------
  { id: "e1", kind: "product", name: "Budget Smartphone", brand: "VoltEdge", category: "electronics", price: 7999, colours: ["black"], rating: 4.2, tags: ["phone", "mobile", "smartphone", "budget", "kala"], description: "Entry smartphone with big battery and dual SIM." },
  { id: "e2", kind: "product", name: "5G Smartphone", brand: "PixelKart", category: "electronics", price: 14999, colours: ["blue"], rating: 4.5, tags: ["phone", "mobile", "smartphone", "5g", "camera", "neela"], description: "5G smartphone with 50MP camera and fast charging." },
  { id: "e3", kind: "product", name: "Wireless Earbuds", brand: "VoltEdge", category: "electronics", price: 1299, colours: ["white"], rating: 4.3, tags: ["earbuds", "audio", "wireless", "safed", "music"], description: "Wireless earbuds with 30-hour charging case." },
  { id: "e4", kind: "product", name: "Noise-Cancel Headphones", brand: "PixelKart", category: "electronics", price: 2999, colours: ["black"], rating: 4.6, tags: ["headphone", "headphones", "audio", "kala", "music"], description: "Over-ear headphones with active noise cancellation." },
  { id: "e5", kind: "product", name: "Smart TV 43 inch", brand: "TechBharat", category: "electronics", price: 24999, colours: ["black"], rating: 4.5, tags: ["tv", "television", "smart", "kala"], description: "43-inch 4K smart TV with voice remote." },
  { id: "e6", kind: "product", name: "Fast Charger", brand: "VoltEdge", category: "electronics", price: 599, colours: ["white"], rating: 4.1, tags: ["charger", "fast", "usb", "safed"], description: "65W fast charger with braided USB-C cable." },
  { id: "e7", kind: "product", name: "Laptop Pro", brand: "PixelKart", category: "electronics", price: 54999, colours: ["grey"], rating: 4.7, tags: ["laptop", "computer", "work"], description: "Thin laptop for work, study and light editing." },
  { id: "e8", kind: "product", name: "Smartwatch", brand: "TechBharat", category: "electronics", price: 3499, colours: ["black"], rating: 4.4, tags: ["watch", "smartwatch", "ghadi", "fitness", "kala"], description: "Smartwatch with heart-rate and sleep tracking." },
  { id: "e9", kind: "product", name: "Bluetooth Speaker", brand: "VoltEdge", category: "electronics", price: 1799, colours: ["red"], rating: 4.3, tags: ["speaker", "bluetooth", "audio", "lal", "music"], description: "Portable Bluetooth speaker with deep bass." },
  { id: "e10", kind: "product", name: "Feature Phone", brand: "PixelKart", category: "electronics", price: 1499, colours: ["blue"], rating: 4.0, tags: ["phone", "mobile", "basic", "keypad", "neela"], description: "Keypad feature phone with torch and FM radio." },

  // ---- Home ---------------------------------------------------------------
  { id: "h1", kind: "product", name: "Wooden Chair", brand: "HomeKala", category: "home", price: 2499, colours: ["brown"], rating: 4.4, tags: ["chair", "kursi", "wooden", "furniture", "bhura"], description: "Solid-wood chair with cushioned seat." },
  { id: "h2", kind: "product", name: "Study Table", brand: "UrbanNest", category: "home", price: 3999, colours: ["brown"], rating: 4.3, tags: ["table", "mez", "desk", "study", "furniture", "bhura"], description: "Compact study table with bookshelf." },
  { id: "h3", kind: "product", name: "Cotton Bedsheet", brand: "HomeKala", category: "home", price: 699, colours: ["blue"], rating: 4.2, tags: ["bedsheet", "bed", "bistar", "cotton", "neela"], description: "Double cotton bedsheet with two pillow covers." },
  { id: "h4", kind: "product", name: "Table Lamp", brand: "Aaranya", category: "home", price: 899, colours: ["yellow"], rating: 4.4, tags: ["lamp", "diya", "light", "peela"], description: "Warm-glow table lamp with fabric shade." },
  { id: "h5", kind: "product", name: "Winter Blanket", brand: "HomeKala", category: "home", price: 1199, colours: ["red"], rating: 4.5, tags: ["blanket", "kambal", "winter", "sardi", "lal"], description: "Thick winter blanket, double-bed size." },
  { id: "h6", kind: "product", name: "Pillow Set", brand: "UrbanNest", category: "home", price: 549, colours: ["white"], rating: 4.1, tags: ["pillow", "takiya", "bed", "bistar", "safed"], description: "Set of two soft microfibre pillows." },
  { id: "h7", kind: "product", name: "Pressure Cooker", brand: "HomeKala", category: "home", price: 1599, colours: ["grey"], rating: 4.6, tags: ["cooker", "kitchen", "rasoi", "bartan", "cooking"], description: "5-litre pressure cooker for everyday dal and rice." },
  { id: "h8", kind: "product", name: "Dinner Set", brand: "Aaranya", category: "home", price: 1999, colours: ["white"], rating: 4.4, tags: ["dinner", "set", "kitchen", "rasoi", "bartan", "plates", "safed"], description: "18-piece dinner set for a family of four." },
  { id: "h9", kind: "product", name: "Ceiling Fan", brand: "UrbanNest", category: "home", price: 2299, colours: ["white"], rating: 4.3, tags: ["fan", "pankha", "ceiling", "safed"], description: "Energy-saving ceiling fan with remote." },
  { id: "h10", kind: "product", name: "Storage Box", brand: "HomeKala", category: "home", price: 449, colours: ["green"], rating: 4.0, tags: ["storage", "box", "dabba", "hara"], description: "Stackable storage box for clothes and toys." },
];

export const FAQS = [
  { id: "faq-return", kind: "faq", name: "Return & refund policy", category: "help", price: null, colours: [], rating: null, tags: ["return", "refund", "policy", "wapsi", "paisa"], description: "Return most items within 7 days of delivery for a full refund to the original payment method. Refunds land in 3–5 working days. (Fictional sample policy.)" },
  { id: "faq-delivery", kind: "faq", name: "Delivery timelines", category: "help", price: null, colours: [], rating: null, tags: ["delivery", "shipping", "kab", "milega", "time"], description: "Metro orders arrive in 2–3 days, other pin codes in 4–7 days. You get a tracking link by SMS once the order ships. (Fictional sample policy.)" },
  { id: "faq-cod", kind: "faq", name: "Cash on delivery (COD)", category: "help", price: null, colours: [], rating: null, tags: ["cod", "cash", "delivery", "bhugtan"], description: "Cash on delivery is available on orders up to ₹10,000 in most pin codes. UPI is also accepted at the doorstep. (Fictional sample policy.)" },
  { id: "faq-warranty", kind: "faq", name: "Warranty & repairs", category: "help", price: null, colours: [], rating: null, tags: ["warranty", "guarantee", "repair", "service"], description: "Electronics carry a 1-year brand warranty. Raise a service request from your orders page and a technician visit is scheduled. (Fictional sample policy.)" },
  { id: "faq-exchange", kind: "faq", name: "Size exchange", category: "help", price: null, colours: [], rating: null, tags: ["exchange", "size", "badli", "replace"], description: "Wrong size? Exchange footwear and clothing for another size within 7 days, subject to stock. (Fictional sample policy.)" },
  { id: "faq-tracking", kind: "faq", name: "Track your order", category: "help", price: null, colours: [], rating: null, tags: ["tracking", "track", "order", "status"], description: "Use the tracking link in your SMS or the orders page to see live status from dispatch to doorstep. (Fictional sample policy.)" },
  { id: "faq-payment", kind: "faq", name: "UPI & card payments", category: "help", price: null, colours: [], rating: null, tags: ["payment", "upi", "card", "bhugtan", "pay"], description: "Pay by UPI, debit/credit card, net-banking or COD. Failed payments are auto-refunded in 3–5 days. (Fictional sample policy.)" },
  { id: "faq-damage", kind: "faq", name: "Damaged item received", category: "help", price: null, colours: [], rating: null, tags: ["damaged", "broken", "kharab", "defective", "return"], description: "If an item arrives damaged, report it within 48 hours with a photo and we arrange a free replacement or refund. (Fictional sample policy.)" },
  { id: "faq-address", kind: "faq", name: "Change delivery address", category: "help", price: null, colours: [], rating: null, tags: ["address", "pata", "change", "delivery"], description: "You can change the delivery address before the order ships, from the orders page. (Fictional sample policy.)" },
  { id: "faq-offer", kind: "faq", name: "Offers & coupons", category: "help", price: null, colours: [], rating: null, tags: ["offer", "coupon", "discount", "chhoot", "sale"], description: "Apply a coupon code at checkout; offers cannot be combined. Bank offers are shown on the payment page. (Fictional sample policy.)" },
];

export const CATALOGUE = [...PRODUCTS, ...FAQS];

export const EXAMPLE_QUERIES = [
  "lal jute chahiye",
  "लाल जूते",
  "sneekers under 2000",
  "sasta phone",
  "return policy kya hai",
];

// Labelled evaluation set: 20 queries across English / Hindi (Devanagari) /
// Hinglish / typo / price intents. `expect` is a declarative relevance spec
// checked against each top-3 result by the evaluation code in search-core.
export const EVAL_SET = [
  { query: "lal jute chahiye", expect: { kind: "product", category: "footwear", colour: "red" }, label: "red footwear" },
  { query: "लाल जूते", expect: { kind: "product", category: "footwear", colour: "red" }, label: "red footwear" },
  { query: "sneekers under 2000", expect: { kind: "product", category: "footwear", maxPrice: 2000 }, label: "footwear ≤ ₹2,000" },
  { query: "sasta phone", expect: { kind: "product", category: "electronics", tag: "phone" }, label: "a phone" },
  { query: "return policy kya hai", expect: { kind: "faq", id: "faq-return" }, label: "return-policy help card" },
  { query: "kurta under 1000", expect: { kind: "product", tag: "kurta", maxPrice: 1000 }, label: "kurta ≤ ₹1,000" },
  { query: "kala kapde", expect: { kind: "product", category: "clothing", colour: "black" }, label: "black clothing" },
  { query: "safed shirt", expect: { kind: "product", tag: "shirt", colour: "white" }, label: "white shirt" },
  { query: "mobail 10000 ke neeche", expect: { kind: "product", tag: "phone", maxPrice: 10000 }, label: "phone ≤ ₹10,000" },
  { query: "neela jeans", expect: { kind: "product", tag: "jeans", colour: "blue" }, label: "blue jeans" },
  { query: "chappal under 1000", expect: { kind: "product", category: "footwear", maxPrice: 1000 }, label: "footwear ≤ ₹1,000" },
  { query: "running shoes", expect: { kind: "product", tag: "running" }, label: "running footwear" },
  { query: "headphones above 2000", expect: { kind: "product", tag: "headphone", minPrice: 2000 }, label: "headphones ≥ ₹2,000" },
  { query: "kursi chahiye", expect: { kind: "product", category: "home", tag: "chair" }, label: "a chair" },
  { query: "रसोई के बर्तन", expect: { kind: "product", category: "home", tag: "kitchen" }, label: "kitchenware" },
  { query: "delivery kab hogi", expect: { kind: "faq", id: "faq-delivery" }, label: "delivery help card" },
  { query: "COD available hai kya", expect: { kind: "faq", id: "faq-cod" }, label: "COD help card" },
  { query: "peeli sari", expect: { kind: "product", tag: "sari", colour: "yellow" }, label: "yellow sari" },
  { query: "winter jacket", expect: { kind: "product", tag: "jacket" }, label: "a jacket" },
  { query: "ghadi under 4000", expect: { kind: "product", tag: "watch", maxPrice: 4000 }, label: "watch ≤ ₹4,000" },
];
