import Maze from "./Maze";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 border-[16px] border-red-900 bg-purple-100 p-4 text-zinc-900">
      <Maze />
    </main>
  );
}
