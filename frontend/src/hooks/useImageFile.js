import { useEffect, useState } from "react";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_SIZE_IN_BYTES = 4 * 1024 * 1024;

function getImageProblem(file) {
  if (!ALLOWED_TYPES.includes(file.type)) return "Choose a JPG, PNG, GIF or WebP image.";
  if (file.size > MAX_SIZE_IN_BYTES) return "Choose an image of 4 MB or less.";
  return "";
}

export function useImageFile() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [imageError, setImageError] = useState("");

  // The browser keeps the image in memory until its preview address is released
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function chooseFile(newFile) {
    const problem = getImageProblem(newFile);
    setImageError(problem);
    if (problem) return;

    setFile(newFile);
    setPreviewUrl(URL.createObjectURL(newFile));
  }

  function clearFile() {
    setFile(null);
    setPreviewUrl("");
    setImageError("");
  }

  return { file, previewUrl, imageError, chooseFile, clearFile };
}
