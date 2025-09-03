"use client";

import { useState } from "react";

type ImageSelectorProps = {
  name: string;
  enable?: boolean;
  classes?: string;
  defaultImage?: string;
};

export default function ImageSelector({
  name,
  enable = true,
  classes,
  defaultImage = "/placeholder_camera.jpg",
}: ImageSelectorProps) {
  const [imagePreview, setImagePreview] = useState(defaultImage);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          setImagePreview(reader.result.toString());
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <label
      htmlFor={name}
      className={`h-64 w-64 rounded-full bg-contain bg-center hover:brightness-150 ${classes}`}
      style={{ backgroundImage: `url(${imagePreview})` }}
    >
      <input
        type="file"
        accept="image/*"
        name={name}
        style={{ display: `${enable ? "initial" : "none"}` }}
        className="w-full h-full opacity-0 hover:cursor-pointer"
        onChange={handleImageChange}
      />
    </label>
  );
}
