import "./globals.css";
import Sidebar from "./components/sidebar";

export const metadata = {
  title: "StudyVault AI",
  description: "AI powered study assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-white">
        <div className="flex min-h-screen">
          <Sidebar />

          <main className="flex-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}