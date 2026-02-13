"use client";

import { useEffect, useState } from "react";

type Product = {
  product_id: number;
  title: string;
  price: number;
  user: {
    name: string;
  };
  category: {
    name: string;
  };
  images: {
    image_url: string;
    sort_order: number;
  }[];
};

export default function AdminPendingProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch("/api/admin/pending");
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateApprovalStatus(
    productId: number,
    status: "approved" | "rejected"
  ) {
    setUpdatingId(productId);

    try {
      const res = await fetch(`/api/admin/approval/${productId}/status `, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          approvalstatus: status,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      // Remove product from list after approval/rejection
      setProducts((prev) =>
        prev.filter((p) => p.product_id !== productId)
      );
    } catch (error) {
      console.error(error);
      alert("Failed to update approval status");
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return <p className="text-center">Loading products...</p>;
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">
        Pending Product Approvals
      </h1>

      {products.length === 0 && (
        <p className="text-gray-500 text-center">
          No pending products
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const mainImage = product.images[0]?.image_url;

          return (
            <div
              key={product.product_id}
              className="border rounded-lg p-4 shadow-sm"
            >
              {mainImage && (
                <img
                  src={mainImage}
                  alt={product.title}
                  className="w-full h-40 object-cover rounded mb-3"
                />
              )}

              <h2 className="font-semibold text-lg">
                {product.title}
              </h2>

              <p className="text-sm text-gray-600">
                Seller: {product.user.name}
              </p>

              <p className="text-sm text-gray-600">
                Category: {product.category.name}
              </p>

              <p className="font-bold mt-2">
                ${product.price.toFixed(2)}
              </p>

              <div className="flex gap-2 mt-4">
                <button
                  disabled={updatingId === product.product_id}
                  onClick={() =>
                    updateApprovalStatus(product.product_id, "approved")
                  }
                  className="flex-1 bg-green-600 text-white py-1 rounded disabled:opacity-50"
                >
                  {updatingId === product.product_id
                    ? "Updating..."
                    : "Approve"}
                </button>

                <button
                  disabled={updatingId === product.product_id}
                  onClick={() =>
                    updateApprovalStatus(product.product_id, "rejected")
                  }
                  className="flex-1 bg-red-600 text-white py-1 rounded disabled:opacity-50"
                >
                  {updatingId === product.product_id
                    ? "Updating..."
                    : "Reject"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
