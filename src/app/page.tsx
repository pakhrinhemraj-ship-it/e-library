export default function Home() {
  return (
       <div className="relative min-h-screen flex items-center justify-center px-4
                bg-[url('/e8.jpg')] bg-center bg-cover bg-no-repeat z-[-50]">
  
  {/* Overlay */}
  <div className="absolute inset-0 bg-black opacity-60"></div>
  
  {/* Content */}
  <h1 className="relative text-white text-3xl font-bold">
    Well To Our E-Library
  </h1>
</div>
  );
}
