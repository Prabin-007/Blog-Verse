const AppError = require("../utils/AppError");

const getFirstMessage = (validationError) => validationError.issues[0].message;

// Checks req.body and replaces it with the cleaned values
const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) throw new AppError(400, getFirstMessage(result.error));

  req.body = result.data;
  next();
};

// Express 5 makes req.query read-only, so the cleaned values go in req.validQuery
const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) throw new AppError(400, getFirstMessage(result.error));

  req.validQuery = result.data;
  next();
};

const MONGO_ID_PATTERN = /^[a-f\d]{24}$/i;

// Used with router.param, so every route with an :id is checked
const validateId = (req, res, next, id) => {
  if (!MONGO_ID_PATTERN.test(id)) throw new AppError(404, "We could not find that");
  next();
};

module.exports = { validateBody, validateQuery, validateId };
