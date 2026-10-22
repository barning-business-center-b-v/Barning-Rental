import InquiryList from "./inquiry-list";
import { getInquiryProducts } from "./get-inquiry-products";

export default async function ProductOrderCard() {
  const products = await getInquiryProducts();

  return <InquiryList products={products} />;
}
