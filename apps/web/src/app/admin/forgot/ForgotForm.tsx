'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { requestPasswordReset, type FormState } from '../actions';
import { inputCls } from '@/components/admin/FieldControl';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="min-h-12 w-full rounded-lg bg-wydad-logo font-semibold text-white hover:bg-wydad-red-hover disabled:opacity-60">
      {pending ? 'Envoi…' : 'Recevoir le lien'}
    </button>
  );
}

export function ForgotForm() {
  const [state, action] = useFormState<FormState, FormData>(requestPasswordReset, {});
  if (state.ok) {
    return (
      <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="space-y-4">
      {state.message && (
        <p role="alert" className="rounded-lg bg-wydad-red/10 px-4 py-3 text-sm font-medium text-wydad-red">
          {state.message}
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Votre e-mail</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputCls} aria-describedby="email-help" />
        <p id="email-help" className="mt-1 text-xs text-fg-secondary">Vous recevrez un lien pour choisir un nouveau mot de passe. Ouvrez-le dans ce même navigateur.</p>
      </div>
      <Submit />
    </form>
  );
}
