const { createClient } = require("redis");

let redisClient = null;

// The client tries to reconnect every few seconds, so only the first failure is logged
const logConnectionChanges = (client) => {
  let failureWasLogged = false;

  client.on("ready", () => {
    failureWasLogged = false;
    console.log("Redis connected");
  });
  client.on("error", (error) => {
    if (failureWasLogged) return;
    failureWasLogged = true;
    console.error("Redis is unavailable, using MongoDB only:", error.message);
  });
};

// Startup does not wait for Redis, because the app also works without it
const connectRedis = async () => {
  if (!process.env.REDIS_URL) return;

  try {
    const client = createClient({
      url: process.env.REDIS_URL,
      // Without this, requests would wait for Redis to come back instead of using MongoDB
      disableOfflineQueue: true,
    });
    logConnectionChanges(client);
    redisClient = client;
    await client.connect();
  } catch (error) {
    console.error("Redis could not start, using MongoDB only:", error.message);
  }
};

// Returns null when Redis is switched off or not connected
const getRedisClient = () => {
  if (!redisClient || !redisClient.isReady) return null;
  return redisClient;
};

// Lets the tests use a small in-memory stand-in
const setRedisClient = (client) => {
  redisClient = client;
};

module.exports = { connectRedis, getRedisClient, setRedisClient };
