// server.js
import express from "express";
import fs from "fs";
import cors from "cors";
import bodyParser from "body-parser";

const app = express();
const PORT = 3000;
const DATA_FILE = "./items.json";

app.use(cors());
app.use(bodyParser.json());

// Helper to read/write JSON file
function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8") || "[]");
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET all items
app.get("/items", (req, res) => {
  res.json(readData());
});

// POST add item
app.post("/items", (req, res) => {
  const items = readData();
  const newItem = {
    id: Date.now(),
    name: req.body.name || "Untitled Task",
  };
  items.push(newItem);
  writeData(items);
  res.status(201).json(newItem);
});

// PUT update item
app.put("/items/:id", (req, res) => {
  const items = readData();
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);

  if (!item) return res.status(404).json({ error: "Item not found" });

  item.name = req.body.name || item.name;
  writeData(items);
  res.json(item);
});

// DELETE item
app.delete("/items/:id", (req, res) => {
  const items = readData();
  const id = parseInt(req.params.id);
  const updated = items.filter(i => i.id !== id);
  if (updated.length === items.length)
    return res.status(404).json({ error: "Item not found" });

  writeData(updated);
  res.json({ message: "Item Deleted", id });
});

// Start server
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
