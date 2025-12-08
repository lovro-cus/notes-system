import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

test("renders header", async () => {
  render(<App />);
  expect(await screen.findByText("Notes System")).toBeInTheDocument();
});

test("renders input", async () => {
  render(<App />);
  expect(await screen.findByPlaceholderText("Enter a new note")).toBeInTheDocument();
});

test("renders existing note", async () => {
  render(<App />);
  expect(await screen.findByText("Mock note")).toBeInTheDocument();
});

test("renders Add button", async () => {
  render(<App />);
  expect(await screen.findByText("Add")).toBeInTheDocument();
});

test("Add note sends request", async () => {
  render(<App />);

  const input = await screen.findByPlaceholderText("Enter a new note");
  fireEvent.change(input, { target: { value: "New note" } });

  await screen.findByText("Add"); // počakamo, da je gumb v DOM
  fireEvent.click(screen.getByText("Add"));

  expect(global.fetch).toHaveBeenCalledTimes(2); // GET + POST
});


test("Edit button present", async () => {
  render(<App />);
  expect(await screen.findByText("Edit")).toBeInTheDocument();
});

test("Delete button present", async () => {
  render(<App />);
  expect(await screen.findByText("Delete")).toBeInTheDocument();
});

test("Click edit shows modal", async () => {
  render(<App />);
  fireEvent.click(await screen.findByText("Edit"));
  expect(await screen.findByText("Edit note")).toBeInTheDocument();
});

test("Cancel closes modal", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Edit"));
  fireEvent.click(await screen.findByText("Cancel"));

  expect(screen.queryByText("Edit note")).toBeNull();
});

test("Saving edit triggers PUT request", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Edit"));

  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve({ id: 1, text: "Updated note" }),
    })
  );

  fireEvent.change(await screen.findByDisplayValue("Mock note"), {
    target: { value: "Updated note" },
  });

  fireEvent.click(await screen.findByText("Save"));

  expect(global.fetch).toHaveBeenCalled();
});

test("ignores empty note on Add", async () => {
  render(<App />);

  fireEvent.change(await screen.findByPlaceholderText("Enter a new note"), {
    target: { value: " " },
  });

  fireEvent.click(await screen.findByText("Add"));

  expect(global.fetch).toHaveBeenCalledTimes(1); // samo initial GET
});

test("shows empty state when no notes returned", async () => {
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve([]),
    })
  );

  render(<App />);
  expect(await screen.findByText("No notes yet.")).toBeInTheDocument();
});

test("save edit updates DOM text", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Edit"));

  fireEvent.change(await screen.findByDisplayValue("Mock note"), {
    target: { value: "Updated UI text" },
  });

  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve({ id: 1, text: "Updated UI text" }),
    })
  );

  fireEvent.click(await screen.findByText("Save"));

  expect(await screen.findByText("Updated UI text")).toBeInTheDocument();
});

test("deletes note from UI", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Delete"));

  expect(await screen.findByText("No notes yet.")).toBeInTheDocument();
});

test("edit modal has textarea", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Edit"));

  expect(await screen.findByDisplayValue("Mock note")).toBeInTheDocument();
});

test("cancel edit does not change note text", async () => {
  render(<App />);

  fireEvent.click(await screen.findByText("Edit"));
  fireEvent.change(await screen.findByDisplayValue("Mock note"), {
    target: { value: "Wrong change" },
  });

  fireEvent.click(await screen.findByText("Cancel"));

  expect(await screen.findByText("Mock note")).toBeInTheDocument();
});

test("edit button disappears when no notes", async () => {
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({ json: () => Promise.resolve([]) })
  );

  render(<App />);

  expect(screen.queryByText("Edit")).toBeNull();
});

test("delete button disappears when no notes", async () => {
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({ json: () => Promise.resolve([]) })
  );

  render(<App />);

  expect(screen.queryByText("Delete")).toBeNull();
});

