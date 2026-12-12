const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const rootDir = path.resolve(__dirname, "..");
const rootNodeModules = path.join(rootDir, "node_modules");
const serverNodeModules = path.join(rootDir, "server", "node_modules");
const rootEnvFile = path.join(rootDir, ".env");

if (!fs.existsSync(rootNodeModules) || !fs.existsSync(serverNodeModules)) {
  console.error("Chưa cài thư viện. Hãy chạy: npm run install:all");
  process.exit(1);
}

if (!fs.existsSync(rootEnvFile)) {
  console.warn(
    "Lưu ý: Chưa có file .env ở thư mục gốc. Frontend sẽ chạy ở chế độ AsyncStorage cục bộ (có thể copy từ .env.example để kết nối Backend)."
  );
}

const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";
const spawnOptions = {
  cwd: rootDir,
  shell: isWindows,
};

const children = [];
let shuttingDown = false;

function killChild(child) {
  if (!child || child.killed || child.exitCode !== null) {
    return;
  }

  if (isWindows && child.pid) {
    try {
      spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
      });
    } catch {
      // Ignore if process has already exited
    }
    return;
  }

  try {
    child.kill("SIGTERM");
  } catch {
    // Ignore if process has already exited
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  for (const child of children) {
    killChild(child);
  }

  process.exit(exitCode);
}

const backend = spawn(npmCmd, ["--prefix", "server", "run", "dev"], {
  ...spawnOptions,
  stdio: ["ignore", "inherit", "inherit"],
});
children.push(backend);

const frontend = spawn(npmCmd, ["run", "frontend"], {
  ...spawnOptions,
  stdio: "inherit",
});
children.push(frontend);

backend.on("error", (err) => {
  console.error("Không thể khởi động Backend:", err.message);
  shutdown(1);
});

frontend.on("error", (err) => {
  console.error("Không thể khởi động Frontend:", err.message);
  shutdown(1);
});

backend.on("exit", (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0);
  }
});

frontend.on("exit", (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
