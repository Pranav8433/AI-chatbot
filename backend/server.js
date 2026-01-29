require("dotenv").config();
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require("./src/services/ai.service");
const app = require("./src/app");
const { text } = require("stream/consumers");
const port = process.env.PORT;

const httpServer = createServer(app);

const io = new Server(httpServer,{
  cors:{
    origin:"http://localhost:5173"
  }
});

const chatHistory = [];

io.on("connection", (socket) => {
  console.log("A user connected");
  socket.on("disconnect", () => {
    console.log("user disconnect");
  });

  socket.on("ai-message", async (data) => {
    console.log(data);
    chatHistory.push({
      role: "user",
      parts: [{ text: data }],
    });
    const response = await generateResponse(chatHistory);
    chatHistory.push({
      role:"model",
      parts:[{text:response}]
    })
    socket.emit("ai-message-response", response);
  });
});

httpServer.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
