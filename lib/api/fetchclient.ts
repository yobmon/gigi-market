export type ProductUser = {
  name: string
}

export type ProductCategory = {
  name: string
}
export type ProductImage = {
  image_id: number
  image_url: string
  sort_order: number
}
export type ReviewUser = {
  id: string
  name: string
  image?: string | null
}

export type Review = {
  review_id: number
  product_id: number
  user_id: string
  rating: number
  comment?: string | null
  created_at: string
  user: ReviewUser
}
export type Product = {
  product_id: number
  user_id: string
  category_id: number
  title: string
  description: string
  price: number
  status: 'active' | 'sold' | 'deleted'
  created_at: string 
  approvalstatus: 'approved' | 'pending' | 'rejected'
    reviews: Review[] 
  user: ProductUser
  category: ProductCategory
  images: ProductImage[]

}

export async function fetchproduct(product_id?:string|null): Promise<Product[]> {
   const url = product_id
    ? `/api/product_posts/collection/category/${product_id}` 
    : `/api/product_posts/collection`;
    try{
const res = await fetch(url, {
    method: 'GET',
    headers: {
        'Content-Type': 'application/json',
    }});

if(!res.ok){
    throw new Error('Failed to fetch products');
}
const data:Product[] = await res.json();
return data;
    }
    catch(error){
        console.error('Error fetching products:', error);
        throw error;
    }
    

}


