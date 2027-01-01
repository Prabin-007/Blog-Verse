const cloudinary = require("../config/cloudinary");
const AppError = require("../utils/AppError");

const MIN_COLOUR_STRENGTH = 50;

// The difference between the strongest and weakest of red, green and blue. Greys score near 0.
const getColourStrength = (hexColour) => {
  const red = parseInt(hexColour.slice(1, 3), 16);
  const green = parseInt(hexColour.slice(3, 5), 16);
  const blue = parseInt(hexColour.slice(5, 7), 16);
  return Math.max(red, green, blue) - Math.min(red, green, blue);
};

// Cloudinary lists colours from most to least common, like [["#1D5C80", 41.2], ...]
const pickMainColour = (colours = []) => {
  const hexColours = colours.map(([hexColour]) => hexColour.slice(0, 7));
  const firstStrongColour = hexColours.find((colour) => getColourStrength(colour) >= MIN_COLOUR_STRENGTH);
  return firstStrongColour || hexColours[0];
};

const sendToCloudinary = (file, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(file.buffer);
  });

const isSetUp = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );

const uploadImage = async (file, folder) => {
  if (!isSetUp()) throw new AppError(503, "Image uploads are not set up yet. Continue without an image");

  try {
    const result = await sendToCloudinary(file, {
      folder,
      colors: true,
      allowed_formats: ["jpg", "png", "gif", "webp"],
      transformation: [{ width: 1600, crop: "limit", quality: "auto" }],
    });
    return { url: result.secure_url, publicId: result.public_id, colour: pickMainColour(result.colors) };
  } catch (error) {
    console.error("Image upload failed:", error.message);
    if (error.http_code === 400) throw new AppError(400, "That image could not be read. Try another one");
    throw new AppError(502, "The image could not be uploaded. Try again in a moment");
  }
};

// A leftover image is harmless, so a failure here must not stop the user's action
const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Old image was not deleted:", error.message);
  }
};

module.exports = { uploadImage, deleteImage, pickMainColour };
