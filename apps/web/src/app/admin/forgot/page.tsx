import Image from 'next/image';
import Link from 'next/link';
import { ForgotForm } from './ForgotForm';

export const metadata = { title: 'Mot de passe oublié' };
export const dynamic = 'force-dynamic';

/** Asks Supabase to e-mail a link to choose a new password */
export default function ForgotPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/images/wydad-crest.svg" alt="" width={64} height={81} className="h-20 w-auto" priority />
          <h1 className="mt-5 font-condensed text-3xl font-extrabold uppercase italic">Mot de passe oublié</h1>
          <p className="mt-1 text-sm text-fg-secondary">Wydad Athletic Club</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <ForgotForm />
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/admin/login" className="font-semibold text-wydad-logo hover:underline">Retour à la connexion</Link>
        </p>
      </div>
    </main>
  );
}
