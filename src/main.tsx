import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { consumeAuthRedirect } from "./api/service";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

consumeAuthRedirect();

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
);
