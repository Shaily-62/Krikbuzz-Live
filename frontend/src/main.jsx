import React from "react";
import ReactDOM from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

function Root() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const application = (
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#151F30",
            color: "#F8FAFC",
            border: "1px solid rgba(255,255,255,0.1)",
          },
        }}
      />
    </AuthProvider>
  );

  return clientId ? (
    <GoogleOAuthProvider clientId={clientId}>{application}</GoogleOAuthProvider>
  ) : (
    application
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
