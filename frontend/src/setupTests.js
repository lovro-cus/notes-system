import '@testing-library/jest-dom';

console.log("Jest setup loaded");


beforeEach(() => {
  global.fetch = jest.fn((url, options = {}) => {
    if (!options.method || options.method === "GET") {
      return Promise.resolve({
        json: () =>
          Promise.resolve([
            { id: 1, text: "Mock note" }
          ])
      });
    }

    if (options.method === "POST") {
        const newText = JSON.parse(options.body).text;
        const newNote = { id: 2, text: newText };
        return Promise.resolve({
            json: () => Promise.resolve(newNote)   // samo eno beležko
        });
    }


    if (options.method === "PUT") {
      const updated = JSON.parse(options.body);
      return Promise.resolve({
        json: () => Promise.resolve({ id: updated.id, text: updated.text })
      });
    }

    if (options.method === "DELETE") {
      return Promise.resolve({
        json: () => Promise.resolve({ success: true })
      });
    }
  });
});
