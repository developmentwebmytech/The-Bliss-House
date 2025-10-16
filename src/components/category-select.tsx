"use client"

import { useEffect, useState } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Category {
  _id: string;
  name: string;
  parentId?: string;
}

interface FormData {
  category: string;
  subcategory: string;
}

interface CategorySelectProps {
  mainCategories: Category[];
  allSubCategories: Category[];
  formData: FormData;
  setFormData: (data: FormData) => void;
}

export default function CategorySelect({
  mainCategories,
  allSubCategories,
  formData,
  setFormData,
}: CategorySelectProps) {
  const [subCategories, setSubCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (formData.category && formData.category !== "none") {
      const filteredSubs = allSubCategories.filter((sub) => sub.parentId === formData.category);
      setSubCategories(filteredSubs);
      if (formData.subcategory && !filteredSubs.some((sub) => sub._id === formData.subcategory)) {
        setFormData({ ...formData, subcategory: "none" });
      }
    } else {
      setSubCategories([]);
      setFormData({ ...formData, subcategory: "none" });
    }
  }, [formData.category, allSubCategories, setFormData]);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="main-category">Main Category</Label>
        <Select
          value={formData.category || "none"}
          onValueChange={(value) => setFormData({ ...formData, category: value })}
        >
          <SelectTrigger id="main-category">
            <SelectValue placeholder="Choose a category" />
          </SelectTrigger>
          <SelectContent>
            {mainCategories.length > 0 ? (
              mainCategories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>
                  {cat.name}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="none" disabled>
                No categories available
              </SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="subcategory">Subcategory</Label>
        <Select
          value={formData.subcategory || "none"}
          onValueChange={(value) => setFormData({ ...formData, subcategory: value })}
          disabled={!subCategories.length}
        >
          <SelectTrigger id="subcategory">
            <SelectValue placeholder="Choose a subcategory" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No Subcategory</SelectItem>
            {subCategories.map((sub) => (
              <SelectItem key={sub._id} value={sub._id}>
                {sub.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}