"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Filter, Grid, List, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ProductCard } from "./ProductCard"

interface ProductsClientProps {
  initialProducts: any[]
  categories: any[]
  brands: any[]
  currentCategory?: string
}

export function  ProductsClient({ initialProducts, categories, brands, currentCategory }: ProductsClientProps) {
  const [products, setProducts] = useState(initialProducts)
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [filters, setFilters] = useState({
    categories: currentCategory ? [currentCategory] : ([] as string[]),
    brands: [] as string[],
    priceRange: [0, 100000] as number[],
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: initialProducts.length,
    pages: Math.ceil(initialProducts.length / 12),
  })

  const [isMobile, setIsMobile] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const [isFetchingMore, setIsFetchingMore] = useState(false)

  // Detect mobile
  useEffect(() => {
    if (typeof window === "undefined") return
    const mql = window.matchMedia("(max-width: 640px)") // Tailwind 'sm' breakpoint
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      const matches = "matches" in e ? e.matches : (e as MediaQueryList).matches
      setIsMobile(matches)
    }
    setIsMobile(mql.matches)
    if (mql.addEventListener) mql.addEventListener("change", handleChange as (e: MediaQueryListEvent) => void)
    else mql.addListener(handleChange as any)
    return () => {
      if (mql.removeEventListener) mql.removeEventListener("change", handleChange as (e: MediaQueryListEvent) => void)
      else mql.removeListener(handleChange as any)
    }
  }, [])

  useEffect(() => {
    if (!isMobile) setIsFilterOpen(false)
  }, [isMobile])

  const BASE_ITEMS_TO_SHOW = 10
  const MOBILE_ITEMS_TO_SHOW = 1
  const itemsToShow = isMobile ? MOBILE_ITEMS_TO_SHOW : BASE_ITEMS_TO_SHOW

  const displayedCategories = showAllCategories ? categories : categories.slice(0, itemsToShow)
  const displayedBrands = showAllBrands ? brands : brands.slice(0, itemsToShow)

  // Fetch products based on filters
  const applyFilters = useCallback(
    async (page = 1, append = false) => {
      // If appending, show fetching indicator, else show main loading
      if (append) setIsFetchingMore(true)
      else setLoading(true)

      try {
        const params = new URLSearchParams()
        params.append("page", page.toString())
        params.append("limit", pagination.limit.toString())

        if (filters.categories.length > 0) params.append("category", filters.categories.join(","))
        if (filters.brands.length > 0) params.append("brand", filters.brands.join(","))
        if (filters.priceRange[0] > 0) params.append("minPrice", filters.priceRange[0].toString())
        if (filters.priceRange[1] < 100000) params.append("maxPrice", filters.priceRange[1].toString())

        const response = await fetch(`/api/products?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          if (append) {
            setProducts((prev) => [...prev, ...data.products])
          } else if (data.products.length > 0) {
            setProducts(data.products)
          }
          setPagination(data.pagination)
        }
      } catch (error) {
        console.error("Failed to fetch filtered products:", error)
      } finally {
        setLoading(false)
        setIsFetchingMore(false)
      }
    },
    [filters, pagination.limit],
  )

  // Update filters
  const handleCategoryChange = (categorySlug: string, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      categories: checked
        ? [...prev.categories, categorySlug]
        : prev.categories.filter((slug) => slug !== categorySlug),
    }))
  }

  const handleBrandChange = (brandId: string, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      brands: checked ? [...prev.brands, brandId] : prev.brands.filter((id) => id !== brandId),
    }))
  }

  // Load more for infinite scroll
  const loadMoreProducts = useCallback(async () => {
    if (loading || pagination.page === pagination.pages || isFetchingMore) return
    const nextPage = pagination.page + 1
    await applyFilters(nextPage, true)
  }, [loading, pagination, isFetchingMore, applyFilters])

  // Observe sentinel for infinite scroll
  useEffect(() => {
    if (!sentinelRef.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0]
        if (first.isIntersecting) {
          loadMoreProducts()
        }
      },
      { root: null, rootMargin: "200px", threshold: 0 },
    )
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [loadMoreProducts])

  // Only fetch if filters actually changed from default
  useEffect(() => {
    const isDefaultFilters =
      filters.categories.length === (currentCategory ? 1 : 0) &&
      filters.brands.length === 0 &&
      filters.priceRange[0] === 0 &&
      filters.priceRange[1] === 100000

    if (!isDefaultFilters) {
      applyFilters(1, false)
    }
  }, [filters, applyFilters, currentCategory])

  const FiltersBody = () => (
    <>
      {/* Price Range */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Price Range</h3>
        <Slider
          value={filters.priceRange}
          onValueChange={(value) => setFilters((prev) => ({ ...prev, priceRange: value }))}
          max={100000}
          step={1000}
          className="w-full"
        />
        <div className="flex justify-between text-sm text-gray-600">
          <span>₹{filters.priceRange[0].toLocaleString()}</span>
          <span>₹{filters.priceRange[1].toLocaleString()}</span>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Categories</h3>
        <div className="space-y-2">
          {displayedCategories.map((category: any) => (
            <div key={category.slug} className="flex items-center space-x-2">
              <Checkbox
                id={category.slug}
                checked={filters.categories.includes(category.slug)}
                onCheckedChange={(checked) => handleCategoryChange(category.slug, checked as boolean)}
              />
              <Label htmlFor={category.slug} className="text-sm">
                {category.name}
              </Label>
            </div>
          ))}
          {categories.length > itemsToShow && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllCategories(!showAllCategories)}
              className="w-full mt-2 text-blue-600 hover:text-blue-800"
            >
              {showAllCategories ? "Show Less" : `Show More (${Math.max(categories.length - itemsToShow, 0)} more)`}
            </Button>
          )}
        </div>
      </div>

      {/* Brands */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Brands</h3>
        <div className="space-y-2">
          {displayedBrands.map((brand: any) => (
            <div key={brand._id} className="flex items-center space-x-2">
              <Checkbox
                id={brand._id}
                checked={filters.brands.includes(brand._id)}
                onCheckedChange={(checked) => handleBrandChange(brand._id, checked as boolean)}
              />
              <Label htmlFor={brand._id} className="text-sm">
                {brand.name}
              </Label>
            </div>
          ))}
          {brands.length > itemsToShow && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllBrands(!showAllBrands)}
              className="w-full mt-2 text-blue-600 hover:text-blue-800"
            >
              {showAllBrands ? "Show Less" : `Show More (${Math.max(brands.length - itemsToShow, 0)} more)`}
            </Button>
          )}
        </div>
      </div>

      <Button
        className="w-full bg-[#0042adef] hover:bg-[#0042ad]"
        onClick={() => applyFilters(1, false)}
        disabled={loading}
      >
        {loading ? "Applying..." : "Apply Filters"}
      </Button>
    </>
  )

  return (
    <main className="container mx-auto px-2 sm:px-3 lg:px-10 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              {filters.categories.length === 1
                ? categories.find((c) => c.slug === filters.categories[0])?.name || "All Products"
                : "All Products"}
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">{pagination?.total ?? products.length} products found</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Filter Button */}
            <Button
              variant="outline"
              size="sm"
              className="sm:hidden bg-transparent"
              onClick={() => setIsFilterOpen((v) => !v)}
              aria-expanded={isFilterOpen}
              aria-controls="mobile-filters"
            >
              <Filter className="h-4 w-4 mr-2" />
              {isFilterOpen ? "Close" : "Filters"}
            </Button>

            {/* View Mode Switch */}
            <div className="flex gap-1">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Filters Drawer */}
        <div
          id="mobile-filters"
          className={`fixed inset-0 z-50 sm:hidden transition-transform duration-300 ${
            isFilterOpen ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsFilterOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-sm bg-background shadow-lg p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" size="icon" onClick={() => setIsFilterOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <FiltersBody />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 hidden sm:block">
            <Card className="sticky top-4">
              <CardContent className="p-6">
                <FiltersBody />
              </CardContent>
            </Card>
          </div>

          {/* Products Grid */}
          {loading && products.length === 0 ? (
            <div className="text-center py-12 col-span-full">
              <p>Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 col-span-full">
              <p className="text-gray-500">No products found matching your criteria</p>
            </div>
          ) : (
            <div
              className={`col-span-1 lg:col-span-3 grid gap-3 sm:gap-3 w-full ${
                viewMode === "grid"
                  ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-1"
              }`}
            >
              {products.map((product: any) => (
                <ProductCard key={product._id ?? product.id} product={product} />
              ))}

              {/* Infinite scroll sentinel */}
              <div className="col-span-full">
                <div ref={sentinelRef} aria-hidden="true" />
                {(isFetchingMore || loading) && (
                  <p className="text-center text-gray-500 py-4" aria-live="polite">
                    Loading more products...
                  </p>
                )}
                {pagination.page >= pagination.pages && (
                  <p className="text-center text-gray-400 py-4">You&apos;re all caught up</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}


//
// 

// "use client"

// import { useState, useEffect, useRef, useCallback } from "react"
// import { Filter, Grid, List, X } from "lucide-react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent } from "@/components/ui/card"
// import { Checkbox } from "@/components/ui/checkbox"
// import { Label } from "@/components/ui/label"
// import { Slider } from "@/components/ui/slider"
// import { ProductCard } from "./ProductCard"

// interface ProductsClientProps {
//   initialProducts: any[]
//   categories: any[]
//   brands: any[]
//   currentCategory?: string
// }

// export function ProductsClient({ initialProducts, categories, brands, currentCategory }: ProductsClientProps) {
//   const [products, setProducts] = useState(initialProducts)
//   const [loading, setLoading] = useState(false)
//   const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
//   const [showAllCategories, setShowAllCategories] = useState(false)
//   const [showAllBrands, setShowAllBrands] = useState(false)
//   const [filters, setFilters] = useState({
//     categories: currentCategory ? [currentCategory] : ([] as string[]),
//     brands: [] as string[],
//     priceRange: [0, 100000] as number[],
//   })
//   const [pagination, setPagination] = useState({
//     page: 1,
//     limit: 12,
//     total: initialProducts.length,
//     pages: Math.ceil(initialProducts.length / 12),
//   })

//   const [isMobile, setIsMobile] = useState(false)
//   const [isFilterOpen, setIsFilterOpen] = useState(false)
//   const observerRef = useRef<IntersectionObserver | null>(null)
//   const sentinelRef = useRef<HTMLDivElement | null>(null)
//   const [isFetchingMore, setIsFetchingMore] = useState(false)

//   useEffect(() => {
//     if (typeof window === "undefined") return
//     const mql = window.matchMedia("(max-width: 640px)") // Tailwind 'sm' breakpoint
//     const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
//       const matches = "matches" in e ? e.matches : (e as MediaQueryList).matches
//       setIsMobile(matches)
//     }
//     setIsMobile(mql.matches)
//     if (mql.addEventListener) mql.addEventListener("change", handleChange as (e: MediaQueryListEvent) => void)
//     else mql.addListener(handleChange as any)
//     return () => {
//       if (mql.removeEventListener) mql.removeEventListener("change", handleChange as (e: MediaQueryListEvent) => void)
//       else mql.removeListener(handleChange as any)
//     }
//   }, [])

//   useEffect(() => {
//     if (!isMobile) setIsFilterOpen(false)
//   }, [isMobile])

//   const BASE_ITEMS_TO_SHOW = 10
//   const MOBILE_ITEMS_TO_SHOW = 1
//   const itemsToShow = isMobile ? MOBILE_ITEMS_TO_SHOW : BASE_ITEMS_TO_SHOW

//   const displayedCategories = showAllCategories ? categories : categories.slice(0, itemsToShow)
//   const displayedBrands = showAllBrands ? brands : brands.slice(0, itemsToShow)

//   // Keep original filtering logic and pagination handling
//   const applyFilters = useCallback(
//     async (page = 1, append = false) => {
//       if (append) setIsFetchingMore(true)
//       else setLoading(true)

//       const params = new URLSearchParams()
//       params.append("page", page.toString())
//       params.append("limit", pagination.limit.toString())

//       if (filters.categories.length > 0) {
//         params.append("category", filters.categories.join(","))
//       }
//       if (filters.brands.length > 0) {
//         params.append("brand", filters.brands.join(","))
//       }
//       if (filters.priceRange[0] > 0) {
//         params.append("minPrice", filters.priceRange[0].toString())
//       }
//       if (filters.priceRange[1] < 100000) {
//         params.append("maxPrice", filters.priceRange[1].toString())
//       }

//       try {
//         const response = await fetch(`/api/products?${params.toString()}`)
//         if (response.ok) {
//           const data = await response.json()
//           setProducts((prev: any[]) => (append ? [...prev, ...data.products] : data.products))
//           setPagination(data.pagination)
//         }
//       } catch (error) {
//         console.error("Failed to fetch filtered products:", error)
//       } finally {
//         if (append) setIsFetchingMore(false)
//         else setLoading(false)
//       }
//     },
//     [filters, pagination.limit],
//   )

//   const handleCategoryChange = (categorySlug: string, checked: boolean) => {
//     setFilters((prev) => ({
//       ...prev,
//       categories: checked
//         ? [...prev.categories, categorySlug]
//         : prev.categories.filter((slug) => slug !== categorySlug),
//     }))
//   }

//   const handleBrandChange = (brandId: string, checked: boolean) => {
//     setFilters((prev) => ({
//       ...prev,
//       brands: checked ? [...prev.brands, brandId] : prev.brands.filter((id) => id !== brandId),
//     }))
//   }

//   const loadMoreProducts = useCallback(async () => {
//     if (loading || pagination.page === pagination.pages || isFetchingMore) return
//     setIsFetchingMore(true)
//     const nextPage = pagination.page + 1

//     await applyFilters(nextPage, true)
//   }, [loading, pagination, isFetchingMore])

//   useEffect(() => {
//     const observer = new IntersectionObserver((entries) => {
//       entries.forEach((entry) => {
//         if (entry.isIntersecting) {
//           loadMoreProducts()
//         }
//       })
//     })

//     if (sentinelRef.current) {
//       observer.observe(sentinelRef.current)
//     }

//     return () => {
//       if (sentinelRef.current) {
//         observer.unobserve(sentinelRef.current)
//       }
//     }
//   }, [loadMoreProducts])

//   useEffect(() => {
//     const el = sentinelRef.current
//     if (!el) return

//     const observer = new IntersectionObserver(
//       (entries) => {
//         const first = entries[0]
//         // Load next page if sentinel is visible and there are more pages
//         if (first.isIntersecting && !loading && !isFetchingMore && pagination.page < pagination.pages) {
//           applyFilters(pagination.page + 1, true)
//         }
//       },
//       { root: null, rootMargin: "200px", threshold: 0 },
//     )

//     observer.observe(el)
//     return () => observer.disconnect()
//   }, [loading, isFetchingMore, pagination.page, pagination.pages, applyFilters])

//   const FiltersBody = () => (
//     <>
//       <div className="flex items-center gap-2 mb-6">
//         <Filter className="h-5 w-5" />
//         <h2 className="text-lg font-semibold">Filters</h2>
//       </div>

//       {/* Price Range */}
//       <div className="mb-6">
//         <h3 className="font-medium mb-3">Price Range</h3>
//         <div className="space-y-4">
//           <Slider
//             value={filters.priceRange}
//             onValueChange={(value) => setFilters((prev) => ({ ...prev, priceRange: value }))}
//             max={100000}
//             step={1000}
//             className="w-full"
//           />
//           <div className="flex justify-between text-sm text-gray-600">
//             <span>₹{filters.priceRange[0].toLocaleString()}</span>
//             <span>₹{filters.priceRange[1].toLocaleString()}</span>
//           </div>
//         </div>
//       </div>

//       {/* Categories */}
//       <div className="mb-6">
//         <h3 className="font-medium mb-3">Categories</h3>
//         <div className="space-y-2">
//           {displayedCategories.map((category: any) => (
//             <div key={category.slug} className="flex items-center space-x-2">
//               <Checkbox
//                 id={category.slug}
//                 checked={filters.categories.includes(category.slug)}
//                 onCheckedChange={(checked) => handleCategoryChange(category.slug, checked as boolean)}
//               />
//               <Label htmlFor={category.slug} className="text-sm">
//                 {category.name}
//               </Label>
//             </div>
//           ))}
//           {categories.length > itemsToShow && (
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => setShowAllCategories(!showAllCategories)}
//               className="w-full mt-2 text-blue-600 hover:text-blue-800"
//             >
//               {showAllCategories ? "Show Less" : `Show More (${Math.max(categories.length - itemsToShow, 0)} more)`}
//             </Button>
//           )}
//         </div>
//       </div>

//       {/* Brands */}
//       <div className="mb-6">
//         <h3 className="font-medium mb-3">Brands</h3>
//         <div className="space-y-2">
//           {displayedBrands.map((brand: any) => (
//             <div key={brand._id} className="flex items-center space-x-2">
//               <Checkbox
//                 id={brand._id}
//                 checked={filters.brands.includes(brand._id)}
//                 onCheckedChange={(checked) => handleBrandChange(brand._id, checked as boolean)}
//               />
//               <Label htmlFor={brand._id} className="text-sm">
//                 {brand.name}
//               </Label>
//             </div>
//           ))}
//           {brands.length > itemsToShow && (
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => setShowAllBrands(!showAllBrands)}
//               className="w-full mt-2 text-blue-600 hover:text-blue-800"
//             >
//               {showAllBrands ? "Show Less" : `Show More (${Math.max(brands.length - itemsToShow, 0)} more)`}
//             </Button>
//           )}
//         </div>
//       </div>

//       <Button
//         className="w-full bg-[#0042adef] hover:bg-[#0042ad]"
//         onClick={() => applyFilters(1, false)}
//         disabled={loading}
//       >
//         {loading ? "Applying..." : "Apply Filters"}
//       </Button>
//     </>
//   )

//   useEffect(() => {
//     applyFilters(1, false)
//   }, [filters, applyFilters])

//   return (
//     <main className="container mx-auto px-2 sm:px-3 lg:px-10 py-6 sm:py-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
//           <div>
//             <h1 className="text-2xl sm:text-3xl font-bold">
//               {filters.categories.length === 1
//                 ? categories.find((c) => c.slug === filters.categories[0])?.name || "All Products"
//                 : "All Products"}
//             </h1>
//             <p className="text-gray-600 text-sm sm:text-base">{pagination?.total ?? products.length} products found</p>
//           </div>

//           <div className="flex items-center gap-2">
//             {/* Mobile Filter Button */}
//             <Button
//               variant="outline"
//               size="sm"
//               className="sm:hidden bg-transparent"
//               onClick={() => setIsFilterOpen((v) => !v)}
//               aria-expanded={isFilterOpen}
//               aria-controls="mobile-filters"
//             >
//               <Filter className="h-4 w-4 mr-2" />
//               {isFilterOpen ? "Close" : "Filters"}
//             </Button>

//             {/* View Mode Switch */}
//             <div className="flex gap-1">
//               <Button
//                 variant={viewMode === "grid" ? "default" : "outline"}
//                 size="icon"
//                 onClick={() => setViewMode("grid")}
//               >
//                 <Grid className="h-4 w-4" />
//               </Button>
//               <Button
//                 variant={viewMode === "list" ? "default" : "outline"}
//                 size="icon"
//                 onClick={() => setViewMode("list")}
//               >
//                 <List className="h-4 w-4" />
//               </Button>
//             </div>
//           </div>

//         </div>

//         {/* Mobile Filters Drawer */}
//         <div
//           id="mobile-filters"
//           className={`fixed inset-0 z-50 sm:hidden transition-transform duration-300 ${
//             isFilterOpen ? "translate-x-0" : "translate-x-full"
//           }`}
//           role="dialog"
//           aria-modal="true"
//         >
//           <div className="absolute inset-0 bg-black/50" onClick={() => setIsFilterOpen(false)} />
//           <div className="absolute inset-y-0 right-0 w-full max-w-sm bg-background shadow-lg p-4 overflow-y-auto">
//             <div className="flex items-center justify-between mb-4">
//               {/* <div className="flex items-center gap-2">
//                 <Filter className="h-5 w-5" />
//                 <h2 className="text-lg font-semibold">Filters</h2>
//               </div> */}
//               <Button variant="ghost" size="icon" onClick={() => setIsFilterOpen(false)} aria-label="Close filters">
//                 <X className="h-5 w-5" />
//               </Button>
//             </div>
//             <FiltersBody />
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
//           {/* Filters Sidebar */}
//           <div className="lg:col-span-1 hidden sm:block">
//             <Card className="sticky top-4">
//               <CardContent className="p-6">
//                 <FiltersBody />
//               </CardContent>
//             </Card>
//           </div>

//           {/* Products Grid */}
//           {loading ? (
//             <div className="text-center py-12 col-span-full">
//               <p>Loading products...</p>
//             </div>
//           ) : products.length === 0 ? (
//             <div className="text-center py-12 col-span-full">
//               <p className="text-gray-500">No products found matching your criteria</p>
//             </div>
//           ) : (
//             <div
//               className={`col-span-1 lg:col-span-3 grid gap-3 sm:gap-3 w-full ${
//                 viewMode === "grid"
//                   ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
//                   : "grid-cols-1"
//               }`}
//             >
//               {products.map((product: any) => (
//                 <ProductCard key={product._id ?? product.id} product={product} />
//               ))}

//               {/* Infinite scroll sentinel row */}
//               <div className="col-span-full">
//                 <div ref={sentinelRef} aria-hidden="true" />
//                 {(isFetchingMore || loading) && (
//                   <p className="text-center text-gray-500 py-4" aria-live="polite">
//                     Loading more products...
//                   </p>
//                 )}
//                 {pagination.page >= pagination.pages && (
//                   <p className="text-center text-gray-400 py-4">You&apos;re all caught up</p>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </main>
//   )
// } in this page when we reload the page then properts aree shoeing but after reloading is done no proodects are showing  