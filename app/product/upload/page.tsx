"use client";

import { useRef, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Field, FieldLabel, FieldContent } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { id: 1, name: "Electronics" },
  { id: 8, name: "Fashion" },
  { id: 3, name: "Home" },
  { id: 4, name: "Beauty" },
  { id: 5, name: "Books" },
  { id: 6, name: "Other" },
];

export default function CreateProductPage() {
  const [loading, setLoading] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const arr: string[] = [];
    Array.from(files).slice(0, 6).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      arr.push(URL.createObjectURL(file));
    });
    setPreviews(arr);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/product", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        alert("Failed to create product");
        setLoading(false);
        return;
      }

      const data = await res.json();
      alert(`Product created with ID: ${data.product_id}`);
     
      setPreviews([]);
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }

    setLoading(false);
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-3xl bg-white text-black border-black/10">
        <CardHeader>
          <CardTitle className="text-2xl">Upload Center</CardTitle>
          <CardDescription>Simple, focused upload UI — black & white theme.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Field>
              <FieldLabel>
                <Label>Title</Label>
              </FieldLabel>
              <FieldContent>
                <Input name="title" placeholder="Product title" required />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>
                <Label>Description</Label>
              </FieldLabel>
              <FieldContent>
                <textarea
                  name="description"
                  placeholder="Short description"
                  className="w-full min-h-[96px] resize-none rounded-md border border-black/10 bg-transparent px-3 py-2 text-base outline-none"
                />
              </FieldContent>
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Field>
                  <FieldLabel>
                    <Label>Price (USD)</Label>
                  </FieldLabel>
                  <FieldContent>
                    <Input name="price" type="number" step="0.01" placeholder="0.00" required />
                  </FieldContent>
                </Field>
              </div>

              <div>
                <Field>
                  <FieldLabel>
                    <Label>Category</Label>
                  </FieldLabel>
                  <FieldContent>
                    <select name="category_id" className="w-full h-9 rounded-md border border-black/10 bg-transparent px-3 text-base outline-none">
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </FieldContent>
                </Field>
              </div>
            </div>

            <Field>
              <FieldLabel>
                <Label>Images</Label>
              </FieldLabel>
              <FieldContent>
                <div className="flex flex-col gap-2">
                  <label className="flex h-40 w-full cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-black/10 bg-black/2 text-center text-sm hover:border-black/20">
                    <input
                      ref={fileRef}
                      type="file"
                      name="images"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => handleFiles(e.target.files)}
                      required
                    />
                    <div className="px-4">
                      <p className="font-medium">Click or drop images here</p>
                      <p className="text-muted-foreground text-xs">Up to 6 images • JPG, PNG</p>
                    </div>
                  </label>

                  {previews.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {previews.map((src, i) => (
                        <div key={i} className="h-24 w-full overflow-hidden rounded-md border border-black/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={`preview-${i}`} className="h-full w-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </FieldContent>
            </Field>

            <CardFooter className="flex items-center justify-between gap-4">
              <div className="text-sm text-muted-foreground">Black & white theme • Clean upload flow</div>
              <div className="flex items-center gap-2">
                <Button variant="outline" type="button" onClick={() => { fileRef.current && (fileRef.current.value = ""); setPreviews([]); }}>
                  Reset
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Uploading..." : "Create Product"}
                </Button>
              </div>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
