import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import shortid from "shortid";

const app = express();

app.use(cors());
app.use(express.json());

const MONGO_Url = process.env.MONGO_URL;
await mongoose.connect(MONGO_Url);

const urlSchema = new mongoose.Schema({
  orinalUrl: {
    type: String,
    required: true,
  },
  shortUrl: {
    type: String,
    required: true,
    unique: true,
  },
});

const Url = mongoose.model("Url", urlSchema);

app.post("/api/shorten", async (req, res) => {
  const { orinalUrl } = req.body;
  const shortUrl = shortid.generate();
  const newUrl = new Url({ orinalUrl, shortUrl });
  await newUrl.save();
  res.status(201).json(newUrl);
});

app.get("/:shortUrl", async (req, res) => {
  const { shortUrl } = req.params;
  const url = await Url.findOne({ shortUrl });

  if (!url) {
    return res.status(404).json({ error: "Url not found" });
  }

  res.redirect(url.orinalUrl);
});

app.listen(3000, () => {
  console.log(`Server running on port 3000`);
});
