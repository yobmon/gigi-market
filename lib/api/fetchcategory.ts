export type Category = {
    category_id: number
    name: string
}

export async function fetchcategory(): Promise<Category[]> {
try{

    const res = await fetch(`/api/create/category`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    if(!res.ok){
        throw new Error('Failed to fetch categories');
    }
    const data:Category[] = await res.json();
    return data;
}catch(error){
console.error('Error fetching categories:', error);
throw error

}




}