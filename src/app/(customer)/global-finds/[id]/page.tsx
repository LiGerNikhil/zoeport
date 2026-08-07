import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { getProductById, transformProduct } from "@/lib/dummyjson";
import { GlobalFindsProductDetail } from "./global-finds-product-detail";

export default async function GlobalFindsProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const apiProduct = await getProductById(id);

  if (!apiProduct) {
    notFound();
  }

  const product = transformProduct(apiProduct);

  return (
    <Container className="py-6">
      <GlobalFindsProductDetail product={product} />
    </Container>
  );
}