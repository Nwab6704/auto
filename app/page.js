import Link from "next/link";
import ThemeButton from "@/components/ThemeButton";

export default function Home() {
  const features = [
    ["👍", "Auto Like", "Like new comments on your Page's posts after a delay you choose."],
    ["💬", "Auto Reply", "Answer new comments with replies you wrote and selected."],
    ["🔒", "Official & private", "Meta OAuth only. Your password and token never touch browser storage."],
  ];
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-6">
      <header className="flex items-center justify-between">
        <span className="font-bold">⚡ PagePilot</span>
        <ThemeButton />
      </header>
      <div className="my-auto py-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Keep up with your Page comments</h1>
        <p className="mx-auto mt-4 max-w-xl muted">Automatic likes and replies for Facebook Pages you manage, through Meta's official API.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="btn">Open dashboard</Link>
          <Link href="/admin" className="btn-ghost">Admin</Link>
        </div>
        <div className="mt-12 grid gap-4 text-left md:grid-cols-3">
          {features.map(([icon, title, text]) => (
            <div key={title} className="card">
              <div className="text-2xl">{icon}</div>
              <h2 className="mt-2 font-semibold">{title}</h2>
              <p className="mt-1 text-sm muted">{text}</p>
            </div>
          ))}
        </div>
      </div>
      <footer className="text-center text-xs muted">Developed by <b>Ft Nawab</b> · <Link href="/privacy" className="underline">Privacy</Link> · Not affiliated with Meta</footer>
    </main>
  );
}
