export const metadata = { title: "scale0 · Next.js starter" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          background: "#0a0a0b",
          color: "#f4f4f5",
          margin: 0,
          padding: "12vh 1.5rem",
        }}
      >
        <div style={{ maxWidth: "32rem", margin: "0 auto" }}>{children}</div>
      </body>
    </html>
  );
}
