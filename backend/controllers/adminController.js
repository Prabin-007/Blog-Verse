// Works out the right TRUSTED_PROXY_COUNT. Shows only numbers, never an IP address.
const getProxyCount = (req, res) => {
  const forwardedFor = req.headers["x-forwarded-for"] || "";
  const addresses = forwardedFor.split(",").map((address) => address.trim());

  // Vercel puts the visitor's address in this header
  const vercelHeader = req.headers["x-vercel-forwarded-for"] || "";
  const visitorAddress = vercelHeader.split(",")[0].trim();
  const position = addresses.lastIndexOf(visitorAddress);
  const wasFound = visitorAddress !== "" && position !== -1;

  res.json({
    suggestedCount: wasFound ? addresses.length - position : "not found",
    currentCount: req.app.get("trust proxy"),
    currentCountIsRight: wasFound && req.ip === visitorAddress,
  });
};

module.exports = { getProxyCount };
