'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // The card follows the pointer a little, on devices with a precise one.
  useEffect(() => {
    const el = scene.current;
    if (!el || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      el.style.setProperty('--ry', `${(e.clientX / innerWidth - 0.5) * 12}deg`);
      el.style.setProperty('--rx', `${(e.clientY / innerHeight - 0.5) * -10}deg`);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const fail = (message: string) => {
    setError(message);
    setPending(false);
    const el = form.current;
    if (el && !reducedMotion()) {
      el.classList.remove('shake');
      void el.offsetWidth; // restarts the animation on repeated errors
      el.classList.add('shake');
    }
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

    if (!reducedMotion()) {
      setLeaving(true);
      await new Promise((done) => setTimeout(done, 450));
    }
    router.push('/admin');
    router.refresh();
  };

  return (
    <main className="login">
      <div className="login-floor" aria-hidden="true" />
      <div className="login-halo" aria-hidden="true" />
      <div ref={scene} className={leaving ? 'login-scene go' : 'login-scene'}>
        <span className="login-back" aria-hidden="true" />
        <form ref={form} className="card" onSubmit={handleSubmit} noValidate>
          <span className="lock" aria-hidden="true">
            <i className="uil uil-lock-alt" />
          </span>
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
              <button
                type="button"
                className="btn ghost"
                aria-pressed={visible}
                aria-label="Afficher le mot de passe"
                onClick={() => setVisible(!visible)}
              >
                <i className={`uil ${visible ? 'uil-eye-slash' : 'uil-eye'}`} aria-hidden="true" />
              </button>
            </div>
            <p className="error" id="password-erreur" role="alert">
              {error}
            </p>
          </div>
          <button type="submit" className="btn" disabled={pending}>
            <i className="uil uil-signin" aria-hidden="true" />
            {pending ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </main>
  );
}
