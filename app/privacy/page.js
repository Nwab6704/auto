import Link from "next/link";

export const metadata = { title: "Privacy & data deletion — PagePilot" };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6 text-sm leading-6">
      <h1 className="text-2xl font-bold">Privacy & data deletion</h1>
      <p>This app has no database. After you sign in with Facebook, your access token is kept in an encrypted, httpOnly cookie in your browser and used only to call Meta's API for your Pages.</p>
      <p>Your preferences, saved replies, activity log and the name and ID of accounts connected in this browser are kept in the browser's Local Storage. Comment text written by other people is not stored.</p>
      <h2 className="text-lg font-semibold">Delete your data</h2>
      <p>Press Disconnect on the dashboard to revoke the app's permissions and remove the session cookie. Clear this site's data in your browser to remove Local Storage. You can also remove the app in Facebook under Settings → Business Integrations.</p>
      <p><Link href="/" className="underline">Back to home</Link> · Developed by <b>Ft Nawab</b></p>
    </main>
  );
}
