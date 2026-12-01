"use client";

import React, { useEffect, useState, useRef } from "react";
import { Media, MediaKind } from "@prisma/client";
import {
  CheckCircle2,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Search,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (items: Media[]) => void;
  multiple?: boolean;
  allowedKinds?: MediaKind[];
  initialSelectedIds?: string[];
  title?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  multiple = false,
  allowedKinds,
  initialSelectedIds = [],
  title = "Cloud Media Library",
}: MediaPickerModalProps) {
  const [mediaList, setMediaList] = useState<Media[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<MediaKind | "ALL">(
    allowedKinds && allowedKinds.length === 1 ? allowedKinds[0] : "ALL",
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const fetchMedia = async () => {
      setIsLoading(true);
      setSelectedIds(initialSelectedIds);
      try {
        const res = await fetch("/api/media");
        const json = await res.json();
        if (res.ok && Array.isArray(json.data)) {
          setMediaList(json.data);
        } else {
          toast.error(json.message || "Unable to load media library.");
        }
      } catch {
        toast.error("Failed to fetch media library.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMedia();
  }, [isOpen, initialSelectedIds]);

  if (!isOpen) return null;

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", file.name);

      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        toast.error(json.message || "Upload failed.");
        return;
      }

      const uploaded: Media = json.data;
      setMediaList((prev) => [uploaded, ...prev]);

      if (multiple) {
        setSelectedIds((prev) => [...prev, uploaded.id]);
      } else {
        setSelectedIds([uploaded.id]);
      }

      toast.success(`Uploaded ${uploaded.fileName}`);
    } catch {
      toast.error("Unable to upload file.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const toggleSelect = (item: Media) => {
    if (multiple) {
      setSelectedIds((prev) =>
        prev.includes(item.id)
          ? prev.filter((id) => id !== item.id)
          : [...prev, item.id],
      );
    } else {
      setSelectedIds([item.id]);
    }
  };

  const handleConfirm = () => {
    const chosen = mediaList.filter((m) => selectedIds.includes(m.id));
    onSelect(chosen);
    onClose();
  };

  const filteredMedia = mediaList.filter((m) => {
    const matchesAllowed =
      !allowedKinds || allowedKinds.length === 0 || allowedKinds.includes(m.kind);
    const matchesKind = kindFilter === "ALL" || m.kind === kindFilter;
    const matchesQuery = m.fileName
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesAllowed && matchesKind && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#ECECEC] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECECEC] px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-[#1F1F1F]">{title}</h3>
            <p className="text-xs text-[#666666]">
              Choose existing cloud files or upload directly to storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#666666] hover:bg-[#F4F4F5] hover:text-[#1F1F1F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar: Search, Filter & Upload */}
        <div className="flex flex-col gap-3 border-b border-[#ECECEC] bg-[#FAFAFA] px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#999999]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search filenames..."
                className="h-9 pl-8 text-xs"
              />
            </div>

            {(!allowedKinds || allowedKinds.length > 1) && (
              <div className="flex items-center gap-1 overflow-x-auto">
                {(["ALL", "IMAGE", "VIDEO", "AUDIO", "DOCUMENT"] as const).map(
                  (kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setKindFilter(kind)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        kindFilter === kind
                          ? "bg-[#7A1F2B] text-white"
                          : "border border-[#ECECEC] bg-white text-[#666666] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      {kind}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleUploadFile}
              className="hidden"
            />
            <Button
              type="button"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  Upload File
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex h-48 items-center justify-center text-sm text-[#666666]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading media library...
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center text-sm text-[#666666]">
              <ImageIcon className="mb-2 h-8 w-8 text-[#CCCCCC]" />
              <p className="font-medium text-[#1F1F1F]">No matching media found</p>
              <p className="mt-1 text-xs">
                Upload a new file above or adjust your filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filteredMedia.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#7A1F2B] ring-2 ring-[#7A1F2B]/30 bg-rose-50/30"
                        : "border-[#ECECEC] bg-white hover:border-[#CCCCCC]"
                    }`}
                  >
                    <div className="relative flex h-28 w-full items-center justify-center bg-[#F4F4F5] overflow-hidden">
                      {item.kind === "IMAGE" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.url}
                          alt={item.altText || item.fileName}
                          className="h-full w-full object-cover"
                        />
                      ) : item.kind === "VIDEO" ? (
                        <Film className="h-8 w-8 text-[#7A1F2B]" />
                      ) : item.kind === "AUDIO" ? (
                        <Music className="h-8 w-8 text-[#7A1F2B]" />
                      ) : (
                        <FileText className="h-8 w-8 text-[#7A1F2B]" />
                      )}

                      {isSelected && (
                        <div className="absolute right-2 top-2 rounded-full bg-[#7A1F2B] p-0.5 text-white shadow">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="p-2.5 space-y-0.5">
                      <p className="truncate text-xs font-semibold text-[#1F1F1F]">
                        {item.fileName}
                      </p>
                      <p className="text-[10px] text-[#666666]">
                        {item.kind} &middot; {formatBytes(item.sizeBytes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#ECECEC] bg-[#FAFAFA] px-6 py-4">
          <p className="text-xs text-[#666666]">
            {selectedIds.length} item{selectedIds.length === 1 ? "" : "s"} selected
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleConfirm}
            >
              Attach Selected
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
