const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const NOTES_FILE = "./notes.json";

function loadNotes() {
    if (!fs.existsSync(NOTES_FILE)) return [];
    return JSON.parse(fs.readFileSync(NOTES_FILE));
}

function saveNotes(notes) {
    fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

app.get("/notes", (req, res) => {
    res.json(loadNotes());
});

app.post("/notes", (req, res) => {
    const notes = loadNotes();
    const newNote = { id: Date.now(), text: req.body.text };
    notes.push(newNote);
    saveNotes(notes);
    res.json(newNote);
});

app.put("/notes/:id", (req, res) => {
    const notes = loadNotes();
    const id = Number(req.params.id);
    const index = notes.findIndex(n => n.id === id);
    if (index === -1) return res.status(404).send("Not found");

    notes[index].text = req.body.text;
    saveNotes(notes);
    res.json(notes[index]);
});

app.delete("/notes/:id", (req, res) => {
    const notes = loadNotes();
    const id = Number(req.params.id);
    const filtered = notes.filter(n => n.id !== id);
    saveNotes(filtered);
    res.json({ success: true });
});

if (require.main === module) {
    app.listen(3001, () => console.log("Backend listening on 3001"));
}

module.exports = app;

