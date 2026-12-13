import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import App from "./App";
import theme from "./theme";
import { CareerProvider } from "./context/CareerContext";
import { StudentAuthProvider } from "./context/StudentAuthContext";
import { AdminAuthProvider } from "./admin/context/AdminAuthContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <StudentAuthProvider>
          <CareerProvider>
            <AdminAuthProvider>
              <App />
            </AdminAuthProvider>
          </CareerProvider>
        </StudentAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
