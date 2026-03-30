import Header from "@/components/layout/Header"
import BookBar from "@/components/layout/BookBar"

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ paddingBottom: "84px" }}>
      <Header />
      <main>{children}</main>
      <BookBar />
    </div>
  )
}
