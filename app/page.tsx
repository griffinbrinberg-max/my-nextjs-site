import Maze from "./Maze";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 border-[16px] border-blue-900 bg-sky-100 p-4 text-zinc-900">
      <p className="text-2xl">Hello</p>
      <h1 className="text-4xl font-bold">My name is Griffin</h1>
      <Maze />
    </main>
  );
}
