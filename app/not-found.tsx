import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#232833] p-6 text-center text-white">
      <div>
        <p className="display text-[clamp(5rem,18vw,11rem)] leading-none text-[#cdea45]">404</p>
        <p className="display mt-2 text-4xl">This shoe walked off.</p>
        <p className="mt-2 font-medium text-white/70">The page you want is not on the shelf.</p>
        <Link href="/" className="mt-6 inline-block min-h-12 rounded-full bg-[#cdea45] px-7 py-3 font-black text-black">Back to the store</Link>
      </div>
    </main>
  );
}
