import "./globals.css";
import AppProvider from "@/components/AppProvider";

export const metadata = {
  title: "PagePilot — Facebook Page Auto Like & Reply",
  description: "Like and reply to comments on your own Facebook Page using Meta's official API. Developed by Ft Nawab.",
  authors: [{ name: "Ft Nawab" }],
};

const theme = `try{var t=localStorage.getItem("fbpa:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body><AppProvider>{children}</AppProvider></body>
    </html>
  );
}
