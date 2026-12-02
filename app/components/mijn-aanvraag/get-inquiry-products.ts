import { cache } from "react";
import { client } from "@/sanity/lib/client";
import {
  INQUIRY_PRODUCTS_QUERY,
  type InquiryProduct,
} from "@/sanity/lib/queries";

// Memoized so the product list and the summary share a single Sanity request.
export const getInquiryProducts = cache(() =>
  client.fetch<InquiryProduct[]>(INQUIRY_PRODUCTS_QUERY),
);
