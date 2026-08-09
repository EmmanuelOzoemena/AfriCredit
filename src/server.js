const app = require("./app");
const env = require("./config/env");

const PORT = env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `AfriCredit Backend Gateway running on port ${PORT} in [${env.NODE_ENV}] mode`,
  );
});

const exitHandler = () => {
  if (server) {
    server.close(() => {
      console.log("Server terminated");
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

const unexpectedErrorHandler = (error) => {
  console.error("Unhandled Exception Detected:", error);
  exitHandler();
};

process.on("uncaughtException", unexpectedErrorHandler);
process.on("unhandledRejection", unexpectedErrorHandler);

process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully...");
  if (server) {
    server.close();
  }
});
