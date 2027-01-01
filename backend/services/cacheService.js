const { getRedisClient } = require("../config/redis");

const VERSION_KEY = "blogs:version";

// Every key contains the version, so raising it makes all older entries unreachable.
// Redis removes them by itself when their time runs out.
const createKey = async (redis, name) => {
  const version = (await redis.get(VERSION_KEY)) || "0";
  return `blogs:${version}:${name}`;
};

const readFromCache = async (name) => {
  const redis = getRedisClient();
  if (!redis) return { key: null, value: null };

  try {
    const key = await createKey(redis, name);
    const savedText = await redis.get(key);
    return { key, value: savedText ? JSON.parse(savedText) : null };
  } catch (error) {
    console.error("Cache read failed:", error.message);
    return { key: null, value: null };
  }
};

const writeToCache = async (key, seconds, value) => {
  const redis = getRedisClient();
  if (!redis || !key) return;

  try {
    await redis.set(key, JSON.stringify(value), { EX: seconds });
  } catch (error) {
    console.error("Cache write failed:", error.message);
  }
};

// Returns the saved copy, or loads it from the database and saves it for next time.
// Only use this for data that is the same for every visitor.
const getOrSetCache = async (name, seconds, loadFromDatabase) => {
  const { key, value: savedValue } = await readFromCache(name);
  if (savedValue) return savedValue;

  const freshValue = await loadFromDatabase();
  // Writing to the key from before the load keeps old data out of a newer version
  await writeToCache(key, seconds, freshValue);
  return freshValue;
};

const clearAllBlogs = async () => {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.incr(VERSION_KEY);
  } catch (error) {
    console.error("Cache clear failed:", error.message);
  }
};

const clearOneBlog = async (blogId) => {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.del(await createKey(redis, `post:${blogId}`));
  } catch (error) {
    console.error("Cache clear failed:", error.message);
  }
};

module.exports = { getOrSetCache, clearAllBlogs, clearOneBlog };
