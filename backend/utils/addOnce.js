const DUPLICATE_KEY_CODE = 11000;

// Creates the document unless it already exists. Returns true only when it was created.
const addOnce = async (Model, fields) => {
  try {
    await Model.create(fields);
    return true;
  } catch (error) {
    if (error.code === DUPLICATE_KEY_CODE) return false;
    throw error;
  }
};

module.exports = addOnce;
