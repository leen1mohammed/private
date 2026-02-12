import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-esport-dark">
      <Navbar />
      
      <div className="flex flex-col items-center justify-center h-[50vh] text-white">
        <h1 className="text-4xl font-bold">جاهز للمعركة؟</h1>
      </div>
    </main>
  );
}