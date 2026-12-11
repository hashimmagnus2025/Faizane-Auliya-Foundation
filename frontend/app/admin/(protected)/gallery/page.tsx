import type { Metadata } from "next";
import { GalleryManager } from "@/components/admin/GalleryManager";

export const metadata: Metadata = { title: "Gallery — Admin", robots: { index: false, follow: false } };

export default function AdminGalleryPage() {
  return <GalleryManager />;
}
