import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");

  const [editId, setEditId] = useState(null);     // ID note, ki jo urejamo
  const [editText, setEditText] = useState("");   // Besedilo za urejanje

  useEffect(() => {
    fetch("http://localhost:3001/notes")
      .then((res) => res.json())
      .then(setNotes);
  }, []);

  const addNote = () => {
    if (!text.trim()) return;

    fetch("http://localhost:3001/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
      .then((res) => res.json())
      .then((note) => {
        setNotes([...notes, note]);
        setText("");
      });
  };

  const deleteNote = (id) => {
    fetch(`http://localhost:3001/notes/${id}`, { method: "DELETE" })
      .then(() => setNotes(notes.filter((n) => n.id !== id)));
  };

  const saveEdit = () => {
    fetch(`http://localhost:3001/notes/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: editText }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setNotes(notes.map(n => n.id === updated.id ? updated : n));
        setEditId(null);
        setEditText("");
      });
  };

  return (
    <div className="container">
      <h1>Notes System</h1>

      <div className="input-wrapper">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter a new note"
        />
        <button onClick={addNote}>Add</button>
      </div>

      <div className="notes-list">
        {notes.map((n) => (
          <div key={n.id} className="note-card">
            <p>{n.text}</p>

            <div className="btn-group">
              <button
                className="edit-btn"
                onClick={() => {
                  setEditId(n.id);
                  setEditText(n.text);
                }}
              >
                Edit
              </button>

              <button className="delete-btn" onClick={() => deleteNote(n.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}

        {notes.length === 0 && (
          <p className="empty">No notes yet.</p>
        )}
      </div>

      {editId && (
        <div className="edit-modal">
          <div className="modal-content">
            <h2>Edit note</h2>

            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
            />

            <div className="modal-buttons">
              <button onClick={saveEdit}>Save</button>
              <button className="delete-btn" onClick={() => setEditId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
