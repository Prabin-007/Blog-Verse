const bcrypt = require("bcryptjs");

const HASH_ROUNDS = 12;

const hashPassword = (password) => bcrypt.hash(password, HASH_ROUNDS);

// Compared when no account matches, so a wrong email takes as long as a wrong password
const placeholderHash = bcrypt.hashSync("no account has this password", HASH_ROUNDS);

const isPasswordCorrect = async (password, passwordHash) => {
  const matches = await bcrypt.compare(password, passwordHash || placeholderHash);
  return matches && Boolean(passwordHash);
};

module.exports = { hashPassword, isPasswordCorrect };
