import type { Metadata } from "next";
import { PhotoCropper } from "./PhotoCropper";

export const metadata: Metadata = {
  title: "4:6 photo cropper — Raghav Sharma",
  description:
    "Upload any photo and download a 4:6 portrait crop under 2 MB. Handles sideways and HEIC photos, entirely in your browser.",
  alternates: { canonical: "/photo-crop" },
};

export default function PhotoCropPage() {
  return <PhotoCropper />;
}
