const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./DB/db");
const userRoutes = require("../src/routes/user.routes");
const postRoutes = require("../src/routes/post.routes")

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/auth/user", userRoutes);
app.use("/auth/post",postRoutes);

module.exports = app;