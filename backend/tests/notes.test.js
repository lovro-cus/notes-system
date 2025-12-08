const request = require("supertest");
const fs = require("fs");
const app = require("../server");

const NOTES_FILE = "./notes.json";

beforeEach(() => {
  fs.writeFileSync(NOTES_FILE, JSON.stringify([
    { id: 1, text: "Test note 1" },
    { id: 2, text: "Test note 2" },
  ], null, 2));
});

describe("Notes API tests", () => {

  test("GET /notes returns list", async () => {
    const res = await request(app).get("/notes");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET returns correct number of notes", async () => {
    const res = await request(app).get("/notes");
    expect(res.body.length).toBe(2);
  });

  test("POST /notes adds note", async () => {
    const res = await request(app)
      .post("/notes")
      .send({ text: "New test" });

    expect(res.body.text).toBe("New test");
  });

  test("POST should return new note with id", async () => {
    const res = await request(app)
      .post("/notes")
      .send({ text: "Note with id" });

    expect(res.body.id).toBeDefined();
  });

  test("PUT updates note text", async () => {
    const res = await request(app)
      .put("/notes/1")
      .send({ text: "Updated" });

    expect(res.body.text).toBe("Updated");
  });

  test("PUT returns 404 if note not found", async () => {
    const res = await request(app)
      .put("/notes/999")
      .send({ text: "Fail" });

    expect(res.statusCode).toBe(404);
  });

  test("DELETE removes note", async () => {
    const res = await request(app).delete("/notes/1");
    expect(res.body.success).toBe(true);

    const getRes = await request(app).get("/notes");
    expect(getRes.body.length).toBe(1);
  });

  test("DELETE does nothing when note missing", async () => {
    const res = await request(app).delete("/notes/999");
    expect(res.body.success).toBe(true);
  });

  test("Notes file changed after POST", async () => {
    await request(app).post("/notes").send({ text: "Check write" });
    const file = JSON.parse(fs.readFileSync(NOTES_FILE));
    expect(file.length).toBe(3);
  });

  test("Notes file changed after DELETE", async () => {
    await request(app).delete("/notes/1");
    const file = JSON.parse(fs.readFileSync(NOTES_FILE));
    expect(file.length).toBe(1);
  });

});
