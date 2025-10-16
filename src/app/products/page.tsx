// // src/app/products/page.tsx
// import { connectDB } from "@/lib/mongodb"
// import { Category } from "@/models/Category"
// import { Brand } from "@/models/Brand"
// import { Product } from "@/models/Product"
// import { ProductsClient } from "@/components/ProductsClient"

// async function getProducts(searchParams: any) {
//   await connectDB()

//   const query: any = { status: "active" }

//   // Apply filters
//   if (searchParams.category) query.category = searchParams.category
//   if (searchParams.brand) query.brand = searchParams.brand

//   // Populate category and brand with strictPopulate: false to avoid errors
//   const products = await Product.find(query)
//     .populate({ path: "category", strictPopulate: false })
//     .populate({ path: "brand", strictPopulate: false })
//     .limit(20)
//     .lean()

//   return JSON.parse(JSON.stringify(products))
// }

// async function getFilters() {
//   await connectDB()

//   const categories = await Category.find({ isActive: true }).lean()
//   const brands = await Brand.find({ isActive: true }).lean()

//   return {
//     categories: JSON.parse(JSON.stringify(categories)),
//     brands: JSON.parse(JSON.stringify(brands)),
//   }
// }

// export default async function ProductsPage({ searchParams }: { searchParams: any }) {
//   const products = await getProducts(searchParams)
//   const filters = await getFilters()

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <ProductsClient
//         initialProducts={products}
//         categories={filters.categories}
//         brands={filters.brands}
//       />
//     </div>
//   )
// }

import { connectDB } from "@/lib/mongodb"
import { Category } from "@/models/Category"
import { Brand } from "@/models/Brand"
import { Product } from "@/models/Product"
import { ProductsClient } from "@/components/ProductsClient"

interface SearchParams {
  category?: string
  brand?: string
}

interface ProductQuery {
  status: string
  category?: string
  brand?: string
}

async function getProducts(searchParams: SearchParams) {
  await connectDB()

  const query: ProductQuery = { status: "active" }

  // Apply filters
  if (searchParams.category) query.category = searchParams.category
  if (searchParams.brand) query.brand = searchParams.brand

  // Populate category and brand with strictPopulate: false to avoid errors
  const products = await Product.find(query)
    .populate({ path: "category", strictPopulate: false })
    .populate({ path: "brand", strictPopulate: false })
    .limit(20)
    .lean()

  return JSON.parse(JSON.stringify(products))
}

async function getFilters() {
  await connectDB()

  const categories = await Category.find({ isActive: true }).lean()
  const brands = await Brand.find({ isActive: true }).lean()

  return {
    categories: JSON.parse(JSON.stringify(categories)),
    brands: JSON.parse(JSON.stringify(brands)),
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const products = await getProducts(searchParams)
  const filters = await getFilters()

  return (
    <div className="min-h-screen bg-gray-50">
      <ProductsClient
        initialProducts={products}
        categories={filters.categories}
        brands={filters.brands}
      />
    </div>
  )
}

  