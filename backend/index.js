const WebSocket = require("ws");

const server = new WebSocket.Server({
  host: "0.0.0.0",
  port: 8000,
});

let messages = [];

server.on("connection", (socket) => {
  console.log("🔥 CLIENT CONNECTED");

  // Wyślij aktualny stan nowemu klientowi
  socket.send(JSON.stringify(messages));

  socket.on("message", (message) => {
    messages.push(message.toString());

    // Wyślij nowy array DO WSZYSTKICH klientów
    server.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(messages));
      }
    });
  });
});