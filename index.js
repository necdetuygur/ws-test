const WebSocket = require("ws");

const ws = new WebSocket.Server({ port: 8080 });

let todos = [];
let nextId = 1;

console.log("✅ WS Todo API running on ws://localhost:8080");

ws.on("connection", (ws) => {
  console.log("🔗 Client connected");

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.action) {
        case "CREATE":
          const newTodo = {
            id: nextId++,
            title: data.title,
            completed: false,
          };
          todos.push(newTodo);
          ws.send(JSON.stringify({ success: true, todo: newTodo }));
          break;

        case "READ":
          ws.send(JSON.stringify({ success: true, todos }));
          break;

        case "UPDATE":
          const todoToUpdate = todos.find((t) => t.id === data.id);
          if (!todoToUpdate) {
            ws.send(
              JSON.stringify({ success: false, error: "Todo not found" }),
            );
            return;
          }
          if (data.title !== undefined) todoToUpdate.title = data.title;
          if (data.completed !== undefined)
            todoToUpdate.completed = data.completed;

          ws.send(JSON.stringify({ success: true, todo: todoToUpdate }));
          break;

        case "DELETE":
          todos = todos.filter((t) => t.id !== data.id);
          ws.send(JSON.stringify({ success: true }));
          break;

        default:
          ws.send(JSON.stringify({ success: false, error: "Unknown action" }));
      }
    } catch (err) {
      ws.send(JSON.stringify({ success: false, error: "Invalid JSON" }));
    }
  });

  ws.on("close", () => {
    console.log("❌ Client disconnected");
  });
});
