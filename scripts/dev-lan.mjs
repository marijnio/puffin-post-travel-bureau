import os from "node:os";
import { spawn } from "node:child_process";

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        addresses.push({ name, address: net.address });
      }
    }
  }
  return addresses;
}

const port = process.env.PORT || "3000";
const lanAddrs = getLanAddresses();

console.log("\n┌──────────────────────────────────────────────────────────────┐");
console.log("│  🐦  Puffin Post Travel Bureau — Couch-Browsing LAN Server  │");
console.log("├──────────────────────────────────────────────────────────────┤");
console.log(`│  Local Mac : http://localhost:${port.padEnd(31)}│`);
if (lanAddrs.length > 0) {
  for (const { name, address } of lanAddrs) {
    const line = `http://${address}:${port} (${name})`;
    console.log(`│  Home Wi-Fi: ${line.padEnd(48)}│`);
  }
} else {
  console.log("│  Home Wi-Fi: Check System Settings → Wi-Fi → IP Address     │");
}
console.log("│  Open the Home Wi-Fi link on iPad/iPhone on the same network.│");
console.log("└──────────────────────────────────────────────────────────────┘\n");

const child = spawn("npx", ["next", "dev", "--turbopack", "-H", "0.0.0.0", "-p", port], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
