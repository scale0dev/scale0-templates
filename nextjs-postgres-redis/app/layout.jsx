export const metadata = { title: "scale0 starter" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: "10vh auto", maxWidth: "32rem", padding: "0 1rem" }}>
        {children}
      </body>
    </html>
  );
}
