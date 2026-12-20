'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const fail = (message: string) => {
    setError(message);
    setPending(false);
    input.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (!password) return fail('Saisissez votre mot de passe.');

    setError('');
    setPending(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.status === 401) return fail('Mot de passe incorrect.');
      if (!res.ok) return fail('Le serveur a rencontré une erreur, réessayez.');
    } catch {
      return fail('Connexion impossible, vérifiez votre réseau.');
    }

    router.push('/admin');
    router.refresh();
  };

  return (
    <main className="login">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div>
          <h1>Admin</h1>
          <p>Connectez-vous pour modifier le contenu du portfolio.</p>
        </div>
        <div className="field">
          <label htmlFor="password">Mot de passe</label>
          <div className="pw">
            <input
              ref={input}
              id="password"
              className="input"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              aria-invalid={Boolean(error)}
              aria-describedby="password-erreur"
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <button type="button" className="btn ghost" aria-pressed={visible} onClick={() => setVisible(!visible)}>
              Afficher
            </button>
          </div>
          <p className="error" id="password-erreur" role="alert">
            {error}
          </p>
        </div>
        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </main>
  );
}
