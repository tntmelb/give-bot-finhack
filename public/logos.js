(() => {
  "use strict";

  const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const byteLimit = 64 * 1024;

  async function prepare(file) {
    if (!file || !imageTypes.has(file.type)) throw new Error("Choose a PNG, JPEG or WebP image.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Choose an image smaller than 5 MB.");

    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      try {
        await image.decode();
      } catch {
        throw new Error("This image could not be opened. Try a different logo.");
      }
      const canvas = document.createElement("canvas");
      for (const side of [320, 224, 160, 96]) {
        const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.9));
        if (blob && blob.size <= byteLimit) {
          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("The logo could not be read."));
            reader.readAsDataURL(blob);
          });
        }
      }
      throw new Error("This logo is too large after resizing. Try a simpler image.");
    } finally {
      URL.revokeObjectURL(source);
    }
  }

  window.GiveLogos = {prepare};
})();
