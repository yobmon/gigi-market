import ProductListClient from '@/app/components/productfetch/ProductListClient'

export default async function ProductsByCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ProductListClient categoryId={id} />
}
