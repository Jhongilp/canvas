export function connectWebsocket() {
  if (window["WebSocket"]) {
    const conn = new WebSocket(`ws://localhost:8080/ws`);

    conn.onopen = function () {
      console.log("WebSocket connection opened to ws://localhost:8080/ws");
      const event = {
        type: "send_message",
        payload: { message: "Hello, server!", playerId: "player1" },
      };
      conn.send(JSON.stringify(event));
    };

    conn.onclose = function (e) {
      console.log("WebSocket connection closed", e);
    };

    conn.onerror = function (err) {
      console.error("WebSocket error:", err);
    };

    // Message handling is done in the game setup
    conn.onmessage = function (e) {
      console.log("Message received:", e.data);
    };

    return conn;
  } else {
    alert("WebSocket is not supported by your browser");
    return null;
  }
}
