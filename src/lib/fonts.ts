import { Inter, Manrope, Michroma } from "next/font/google";

// Typography: Manrope for headings, nav, buttons and stats. Inter for body text.
// Labels, eyebrows, section numbers and the logo are meant to be Azonix. Azonix is
// free for personal use only, so until a commercial license is bought, Michroma
// (same wide, technical feel, open license) stands in. To switch: put the licensed
// file in src/fonts and load it with next/font/local as --font-label-face.
export const manrope = Manrope({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-manrope", display: "swap" });
export const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-inter", display: "swap" });
export const label = Michroma({ subsets: ["latin"], weight: "400", variable: "--font-label-face", display: "swap" });
