import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

document.documentElement.classList.toggle("mentor", localStorage.getItem("mode") === "mentor");

createRoot(document.getElementById("root")!).render(<App />);
