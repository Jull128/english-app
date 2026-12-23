import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthSvc } from "./api";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

AuthSvc.consumeRedirect();

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
