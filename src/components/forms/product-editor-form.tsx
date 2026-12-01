"use client";

import { Category, Media, Product, ProductMedia } from "@prisma/client";
import { FileText, Image as ImageIcon, Paperclip, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { MediaPickerModal } from "@/components/admin/media-picker-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type ProductWithMedia = Product & {
  productMedia: (ProductMedia & { media: Media })[];
};

export function ProductEditorForm({
  product,
  categories,
}: {
  product?: ProductWithMedia | null;
  categories: Category[];
}) {
  const router = useRouter();
  const coverMedia = product?.productMedia.find(
    (entry) => entry.role === "COVER",
  );
  const initialDownloads =
    product?.productMedia
      .filter((entry) => entry.role === "DOWNLOAD")
      .map((entry) => entry.media) || [];
  const downloadMediaIds = initialDownloads.map((m) => m.id);

  const [selectedCover, setSelectedCover] = useState<Media | null>(
    coverMedia?.media || null,
  );
  const [selectedDownloads, setSelectedDownloads] =
    useState<Media[]>(initialDownloads);
  const [pickerMode, setPickerMode] = useState<"cover" | "downloads" | null>(
    null,
  );

  const form = useForm<any>({
    defaultValues: {
      title: product?.title || "",
      slug: product?.slug || "",
      excerpt: product?.excerpt || "",
      description: product?.description || "",
      type: product?.type || "EBOOK",
      status: product?.status || "DRAFT",
      sku: product?.sku || "",
      priceCents: product?.priceCents || 0,
      compareAtPriceCents: product?.compareAtPriceCents || null,
      categoryId: product?.categoryId || categories[0]?.id || "",
      featured: product?.featured || false,
      popularScore: product?.popularScore || 0,
      features: Array.isArray(product?.features)
        ? (product?.features as string[])
        : [],
      featuresText: Array.isArray(product?.features)
        ? (product?.features as string[]).join("\n")
        : "",
      coverMediaId: coverMedia?.mediaId || "",
      downloadMediaIds,
      downloadMediaIdsText: downloadMediaIds.join(", "),
      seoTitle: product?.seoTitle || "",
      seoDescription: product?.seoDescription || "",
    },
  });

  const selectedCategoryId = useWatch({
    control: form.control,
    name: "categoryId",
  });
  const selectedType = useWatch({ control: form.control, name: "type" });
  const selectedStatus = useWatch({ control: form.control, name: "status" });

  const submit = form.handleSubmit(async (values) => {
    const payload = {
      ...values,
      features: (values.featuresText || "")
        .split("\n")
        .map((item: string) => item.trim())
        .filter(Boolean),
      downloadMediaIds: (values.downloadMediaIdsText || "")
        .split(",")
        .map((item: string) => item.trim())
        .filter(Boolean),
      coverMediaId: values.coverMediaId || null,
    };

    const response = await fetch(
      product ? `/api/products/${product.id}` : "/api/products",
      {
        method: product ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const result = await response.json();
    if (!response.ok) {
      toast.error(result.message || "Unable to save product.");
      return;
    }
    toast.success(product ? "Product updated." : "Product created.");
    router.push("/admin/products");
    router.refresh();
  });

  return (
    <form className="space-y-6" onSubmit={submit}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" {...form.register("title")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" {...form.register("slug")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" {...form.register("sku")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="categoryId">Category</Label>
          <Select
            value={selectedCategoryId || ""}
            onValueChange={(value) => form.setValue("categoryId", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={selectedType || "EBOOK"}
            onValueChange={(value) => form.setValue("type", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {["EBOOK", "AUDIOBOOK", "WORKBOOK", "COURSE"].map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={selectedStatus || "DRAFT"}
            onValueChange={(value) => form.setValue("status", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {["DRAFT", "PUBLISHED", "ARCHIVED"].map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priceCents">Price (kobo/cents)</Label>
          <Input
            id="priceCents"
            type="number"
            {...form.register("priceCents", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="compareAtPriceCents">Compare at price</Label>
          <Input
            id="compareAtPriceCents"
            type="number"
            {...form.register("compareAtPriceCents", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="popularScore">Popularity score</Label>
          <Input
            id="popularScore"
            type="number"
            {...form.register("popularScore", { valueAsNumber: true })}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>Cover Image</Label>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#ECECEC] bg-[#FAFAFA] p-3">
            {selectedCover ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedCover.url}
                  alt={selectedCover.altText || selectedCover.fileName}
                  className="h-14 w-14 rounded-xl object-cover border border-[#ECECEC]"
                />
                <div className="text-xs">
                  <p className="font-semibold text-[#1F1F1F]">
                    {selectedCover.fileName}
                  </p>
                  <p className="text-[#666666] font-mono">{selectedCover.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCover(null);
                    form.setValue("coverMediaId", "");
                  }}
                  className="p-1 text-[#666666] hover:text-rose-600 cursor-pointer"
                  title="Remove cover"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <span className="text-xs text-[#666666]">
                No cover image selected.
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPickerMode("cover")}
            >
              <ImageIcon className="mr-1.5 h-3.5 w-3.5" />
              {selectedCover ? "Change Cover" : "Choose Cover Image"}
            </Button>
          </div>
          <input type="hidden" {...form.register("coverMediaId")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea id="excerpt" {...form.register("excerpt")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" {...form.register("description")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="featuresText">Features (one per line)</Label>
          <Textarea id="featuresText" {...form.register("featuresText")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <div className="flex items-center justify-between">
            <Label>Downloadable Files (Ebooks, Workbooks, Audiobooks, Bonuses)</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPickerMode("downloads")}
            >
              <Paperclip className="mr-1.5 h-3.5 w-3.5" />
              Attach Download Files
            </Button>
          </div>

          {selectedDownloads.length > 0 ? (
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#ECECEC] bg-[#FAFAFA] p-3">
              {selectedDownloads.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#ECECEC] bg-white px-3 py-1.5 text-xs"
                >
                  <FileText className="h-3.5 w-3.5 text-[#7A1F2B]" />
                  <span className="font-medium text-[#1F1F1F]">
                    {item.fileName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = selectedDownloads.filter(
                        (d) => d.id !== item.id,
                      );
                      setSelectedDownloads(next);
                      form.setValue(
                        "downloadMediaIdsText",
                        next.map((d) => d.id).join(", "),
                      );
                    }}
                    className="text-[#666666] hover:text-rose-600 cursor-pointer"
                    title="Remove file"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#E4E4E7] p-3 text-xs text-[#666666]">
              No downloadable files attached yet.
            </p>
          )}
          <input type="hidden" {...form.register("downloadMediaIdsText")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="seoTitle">SEO title</Label>
          <Input id="seoTitle" {...form.register("seoTitle")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="seoDescription">SEO description</Label>
          <Input id="seoDescription" {...form.register("seoDescription")} />
        </div>
      </div>
      <Button disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting
          ? "Saving..."
          : product
            ? "Update product"
            : "Create product"}
      </Button>

      <MediaPickerModal
        isOpen={pickerMode !== null}
        onClose={() => setPickerMode(null)}
        multiple={pickerMode === "downloads"}
        allowedKinds={pickerMode === "cover" ? ["IMAGE"] : undefined}
        initialSelectedIds={
          pickerMode === "cover"
            ? selectedCover
              ? [selectedCover.id]
              : []
            : selectedDownloads.map((d) => d.id)
        }
        title={
          pickerMode === "cover"
            ? "Select Product Cover Image"
            : "Attach Downloadable Product Files"
        }
        onSelect={(items) => {
          if (pickerMode === "cover") {
            const cover = items[0] || null;
            setSelectedCover(cover);
            form.setValue("coverMediaId", cover ? cover.id : "");
          } else if (pickerMode === "downloads") {
            setSelectedDownloads(items);
            form.setValue(
              "downloadMediaIdsText",
              items.map((d) => d.id).join(", "),
            );
          }
        }}
      />
    </form>
  );
}
