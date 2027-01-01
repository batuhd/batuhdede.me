"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: "#ffffff",
          color: "#0a0a0a",
          minHeight: "100vh",
          margin: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 640, padding: "0 1rem" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://http.cat/500.jpg"
            alt="HTTP 500 Internal Server Error"
            width={640}
            height={480}
            style={{
              width: "100%",
              maxWidth: 448,
              height: "auto",
              border: "1px solid #e5e5e5",
            }}
          />
          <h1 style={{ marginTop: 32, fontSize: "2rem", fontWeight: 300 }}>
            Something went wrong
          </h1>
          <p style={{ marginTop: 12, color: "#666666" }}>
            An unexpected error occurred. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 32,
              padding: "10px 20px",
              border: "1px solid #e5e5e5",
              background: "transparent",
              color: "#0a0a0a",
              fontSize: "0.875rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
