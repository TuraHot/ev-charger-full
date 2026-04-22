const fs = require("fs");
const path = require("path");

const logFilePath = path.join(__dirname, "logs.txt");

function getThaiTime() {
  const now = new Date();
  return new Date(now.getTime() + 7 * 60 * 60 * 1000)
    .toISOString()
    .replace("T", " ")
    .substring(0, 19);
}

function addLog(message) {
  const log = `[${getThaiTime()}] ${message}\n`;
  fs.appendFileSync(logFilePath, log, "utf8");
}

function getLogs() {
  if (!fs.existsSync(logFilePath)) return [];
  return fs.readFileSync(logFilePath, "utf8").split("\n");
}

module.exports = { addLog, getLogs };