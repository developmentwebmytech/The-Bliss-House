"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Edit, Trash2, Tag } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import ImageUpload from "@/components/ImageUpload"
import Image from "next/image"

interface ServiceCategory {
  _id: string
  name: string
  description?: string
  image?: string
  isActive: boolean
  createdAt: string
}

export default function ServiceCategoryManagement() {
  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/service-categories")
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error("Error fetching service categories:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingCategory
        ? `/api/admin/service-categories/${editingCategory._id}`
        : "/api/admin/service-categories"
      const method = editingCategory ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast({
          title: editingCategory ? "Service Category Updated" : "Service Category Created",
          description: `Service category has been ${editingCategory ? "updated" : "created"} successfully.`,
        })
        fetchCategories()
        setDialogOpen(false)
        resetForm()
      } else {
        throw new Error("Failed to save service category")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save service category. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (category: ServiceCategory) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/service-categories/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Service Category Deleted",
          description: "Service category has been deleted successfully.",
        })
        fetchCategories()
      } else {
        throw new Error("Failed to delete service category")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete service category. Please try again.",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({ name: "", description: "", image: "" })
    setEditingCategory(null)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    resetForm()
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Service Categories
          </h2>
          <p className="text-gray-600 text-sm md:text-base">Manage your service categories</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setDialogOpen(true)} className="w-full sm:w-auto text-sm md:text-base">
              <Plus className="w-4 h-4 mr-2" />
              Add Service Category
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-lg sm:max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg md:text-xl">
                {editingCategory ? "Edit Service Category" : "Add New Service Category"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-sm md:text-base font-medium">
                  Category Name
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  className="mt-1 text-sm md:text-base"
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-sm md:text-base font-medium">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="mt-1 text-sm md:text-base"
                />
              </div>
              <ImageUpload
                value={formData.image}
                onChange={(url) => setFormData((prev) => ({ ...prev, image: url }))}
                folder="categories"
                label="Category Image"
              />
              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDialogClose}
                  className="w-full sm:w-auto bg-transparent text-sm md:text-base"
                >
                  Cancel
                </Button>
                <Button type="submit" className="w-full sm:w-auto text-sm md:text-base">
                  {editingCategory ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm md:text-base">Loading service categories...</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16 md:w-20">Image</TableHead>
                    <TableHead className="min-w-[100px]">Name</TableHead>
                    <TableHead className="hidden md:table-cell min-w-[150px]">Description</TableHead>
                    <TableHead className="w-20 md:w-24">Status</TableHead>
                    <TableHead className="hidden lg:table-cell w-24">Created</TableHead>
                    <TableHead className="w-24 md:w-28">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category._id}>
                      <TableCell>
                        {category.image ? (
                          <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden">
                            <Image
                              src={category.image || "/placeholder.svg"}
                              alt={category.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Tag className="w-4 h-4 md:w-6 md:h-6 text-gray-400" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-sm md:text-base">{category.name}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm md:text-base">
                        {category.description || "-"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs md:text-sm ${
                            category.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm md:text-base">
                        {new Date(category.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(category)}
                            className="p-2"
                          >
                            <Edit className="w-3 h-3 md:w-4 md:h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="p-2 bg-transparent">
                                <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="w-[95vw] max-w-md">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-lg md:text-xl">
                                  Are you sure?
                                </AlertDialogTitle>
                                <AlertDialogDescription className="text-sm md:text-base">
                                  This action cannot be undone. This will permanently delete the service category.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                                <AlertDialogCancel className="w-full sm:w-auto text-sm md:text-base">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(category._id)}
                                  className="w-full sm:w-auto text-sm md:text-base"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}