import "./globals.css";

export const metadata = {
  title: "JSON Viewer",
  description: "Inspect, search, and copy JSON paths.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
