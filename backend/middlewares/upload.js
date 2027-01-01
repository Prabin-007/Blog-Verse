const multer = require("multer");
const AppError = require("../utils/AppError");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const acceptImagesOnly = (req, file, callback) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) return callback(null, true);
  callback(new AppError(400, "Choose a JPG, PNG, GIF or WebP image"));
};

// Images stay in memory until the rest of the form has been checked
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: acceptImagesOnly,
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 10 },
});

// Reads a form with one optional image, for example readImageForm("coverImage")
const readImageForm = (fieldName) => {
  const readForm = upload.single(fieldName);

  return (req, res, next) => {
    readForm(req, res, (error) => {
      if (!error) return next();

      const hasClearMessage = error instanceof AppError || error instanceof multer.MulterError;
      if (hasClearMessage) return next(error);
      // Anything else is a damaged or interrupted form, which is not a fault of the server
      next(new AppError(400, "The form could not be read. Try again"));
    });
  };
};

module.exports = readImageForm;
