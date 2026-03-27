const fs = require("fs");
const path = require("path");

// Fix useAuthHook.js
const useAuthHookPath = path.join(__dirname, "src/context/useAuthHook.js");
let useAuthHook = fs.readFileSync(useAuthHookPath, "utf8");
useAuthHook = useAuthHook.replace("AuthContextCreator", "AuthContext");
fs.writeFileSync(useAuthHookPath, useAuthHook);
console.log(
  "✓ Fixed useAuthHook.js - changed import from AuthContextCreator to AuthContext",
);

// Fix Login.jsx
const loginPath = path.join(__dirname, "src/auth/Login.jsx");
let login = fs.readFileSync(loginPath, "utf8");
login = login.replace(
  'from "@/context/AuthContext"',
  'from "@/context/useAuthHook"',
);
login = login.replace(/} catch \(error\) \{/g, "} catch {");
fs.writeFileSync(loginPath, login);
console.log("✓ Fixed Login.jsx - changed import path and fixed error handling");

console.log("\n✅ All import issues resolved!");
