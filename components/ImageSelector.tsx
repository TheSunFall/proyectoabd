"use client";

import { useState } from "react";

interface ImageSelectorProps extends React.HTMLAttributes<HTMLDivElement> {
  name?: string;
  defaultImage?: string;
}

export default function ImageSelector({
  name = "image_selector",
  defaultImage = "/placeholder_camera.jpg",
  ...props
}: ImageSelectorProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(defaultImage);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          setImagePreview(reader.result.toString());
        }
      };
      reader.readAsDataURL(file);
    }
  }

  async function uploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    const formdata = new FormData();
    if (file) {
      formdata.append("img_file", file);
      await fetch("/api/imgupload", {
        method: "POST",
        body: formdata,
      });
    }
  }

  return (
    <div
      {...props}
      className={`rounded-full bg-no-repeat bg-center bg-cover hover:brightness-150 ${props.className}`}
      style={{ backgroundImage: `url(${imagePreview})` }}
    >
      <input
        type="file"
        accept="image/*"
        name={name}
        className="w-full h-full opacity-0 hover:cursor-pointer"
        onChange={handleImageChange}
        onSubmit={uploadImage}
      />
    </div>
  );
}
