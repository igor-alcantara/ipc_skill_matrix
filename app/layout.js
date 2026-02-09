import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutClient from "./layout-client";
import { cookies } from 'next/headers';
import { verifyToken } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "IPC Global Skills Matrix",
  description: "Skills Matrix Dashboard",
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token');
  let user = null;

  if (token) {
    const decoded = verifyToken(token.value);
    if (decoded && decoded.email) {
      // Fetch full details to ensure Sidebar has the name
      // We can import execute from lib/db
      const { execute } = require('@/lib/db');
      const query = `
          SELECT u.*, e.first_name, e.last_name, e.title 
          FROM Users u
          LEFT JOIN Employees e ON u.email = e.email
          WHERE u.email = ?
       `;
      const rows = await execute(query, [decoded.email]);
      if (rows && rows.length > 0) {
        const u = rows[0];
        user = {
          userId: u.USER_ID,
          email: u.EMAIL,
          role: u.ROLE,
          name: u.FIRST_NAME ? `${u.FIRST_NAME} ${u.LAST_NAME}` : u.EMAIL,
          title: u.TITLE || 'User'
        };
      } else {
        user = decoded; // Fallback
      }
    }
  }

  // If we need more user details (like name) that are not in token, we might need to fetch DB here.
  // But for performance, let's assume we put name in token or just use email for now, 
  // OR update generateToken to include name. 
  // Let's update generateToken in lib/auth.js to include name/title if available.

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <LayoutClient user={user}>
          {children}
        </LayoutClient>
      </body>
    </html>
  );
}
