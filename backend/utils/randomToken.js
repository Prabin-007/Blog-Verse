const { createHash, randomBytes } = require("crypto");

const createRandomToken = () => randomBytes(32).toString("hex");

// Only the hash is stored, so a leaked database does not contain usable tokens
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

module.exports = { createRandomToken, hashToken };
