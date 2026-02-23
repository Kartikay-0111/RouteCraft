import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { Toaster } from "sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from "next-themes"

const formulaRegular = localFont({
  src: "../public/fonts/Formula1-Regular_web_0.ttf",
  variable: "--font-formula-regular",
  weight: "400",
  display: "swap",
})

const formulaBold = localFont({
  src: "../public/fonts/Formula1-Bold_web_0.ttf",
  variable: "--font-formula-bold",
  weight: "700",
  display: "swap",
})

const formulaWide = localFont({
  src: "../public/fonts/Formula1-Wide_web_0.ttf",
  variable: "--font-formula-wide",
  weight: "400",
  display: "swap",
})

export const metadata: Metadata = {
  title: "RouteCraft",
  description: "Built for speed.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${formulaRegular.variable} ${formulaBold.variable} ${formulaWide.variable} bg-carbon text-white-smoke font-body antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster
            position="top-right"
            closeButton
            expand={false}
            toastOptions={{
              className: "!bg-carbon-mid !text-white-smoke !border-steel/20 !rounded-none !font-display !uppercase !tracking-wider !text-xs",
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
