const multer = require("multer");
const AppError = require("../utils/AppError");

const DUPLICATE_KEY_CODE = 11000;

const notFound = (req, res) => {
  res.status(404).json({ error: "This address does not exist" });
};

const getUploadErrorMessage = (error) => {
  if (error.code === "LIMIT_FILE_SIZE") return "The image must be smaller than 4 MB";
  return "The image could not be read. Choose one image and try again";
};

// Turns any error into a status code and a message that is safe to show
const describeError = (error) => {
  if (error instanceof AppError) return { status: error.status, message: error.message };
  if (error instanceof multer.MulterError) return { status: 400, message: getUploadErrorMessage(error) };
  if (error.code === DUPLICATE_KEY_CODE) return { status: 409, message: "This already exists" };

  // Express uses these for problems such as broken JSON or a body that is too large
  const isBadRequest = error.status >= 400 && error.status < 500;
  if (isBadRequest) return { status: error.status, message: "The request could not be read" };

  return { status: 500, message: "Something went wrong on our side. Please try again" };
};

// Express recognises error handlers by their four parameters, so `next` must stay
const errorHandler = (error, req, res, next) => {
  const { status, message } = describeError(error);
  if (status === 500) console.error(error);
  res.status(status).json({ error: message });
};

module.exports = { notFound, errorHandler };
