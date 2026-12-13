export const LISTING_MODES: { value: ListingMode; label: string }[] = [
  { value: "FIXED_PRICE", label: "Fixed Price" },
  { value: "NEGOTIABLE", label: "Negotiable" },
  { value: "FREE", label: "Free" },
  { value: "PURPLE", label: "Purple" },
  { value: "TEAL", label: "Teal" },
];

export type ListingMode = "FIXED_PRICE" | "NEGOTIABLE" | "FREE" | "PURPLE" | "TEAL";