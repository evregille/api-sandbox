import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import "./globals.css";
import SessionProvider from "./SessionProvider";
import { getServerSession } from "next-auth";
import authOptions from "./lib/configs/auth/authOptions";

export const metadata = {
  title: "Gnomes API Sandbox App",
  description: "Gnomes API Sandbox App",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions)
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css" />
      </head>
      <body>
      <SessionProvider session={session}>
        <Header />
        
          {children}
        
        <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
