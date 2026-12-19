import { loadEnv } from "vite";
import { validateClientEnv } from "./client-env.ts";

const mode = process.argv[2] || "production";
validateClientEnv(loadEnv(mode, process.cwd(), "VITE_"));
console.log("Client environment validated.");
