const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const { attachUser } = require("./middlewares/authenticate");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes = require("./routes/aiRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// How many servers (such as Vercel and Render) pass a request on before it reaches this app.
// The rate limits need this to see the visitor's real IP address.
app.set("trust proxy", Number(process.env.TRUSTED_PROXY_COUNT) || 0);

app.use(helmet());
app.use(express.json({ limit: "200kb" }));
app.use(cookieParser());
app.use(attachUser);

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
