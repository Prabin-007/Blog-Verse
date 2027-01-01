const { z } = require("zod");
const useSimpleLineBreaks = require("../utils/useSimpleLineBreaks");
const { fullName } = require("./authSchemas");

const profileSchema = z.object({
  fullName,
  bio: z
    .string()
    .overwrite(useSimpleLineBreaks)
    .trim()
    .max(200, "Use 200 characters or fewer for your bio")
    .default(""),
});

module.exports = { profileSchema };
