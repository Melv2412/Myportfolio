'use client';

import { useState } from 'react';

const FIELDS = [
  { name: 'nom', label: 'Nom', type: 'text', autoComplete: 'name' },
  { name: 'mail', label: 'E-mail', type: 'email', autoComplete: 'email' },
  { name: 'sujet', label: 'Projet', type: 'text', full: true },
  { name: 'message', label: 'Message', type: 'area', full: true },
];

export default function ContactForm({ recipient }: { recipient: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const controls = FIELDS.map((f) => form.elements.namedItem(f.name) as HTMLInputElement);

    const found: Record<string, string> = {};
    for (const control of controls) {
      if (!control.value.trim()) found[control.name] = 'Ce champ est obligatoire.';
      else if (!control.validity.valid) found[control.name] = 'Adresse e-mail invalide.';
    }
    setErrors(found);

    const firstInvalid = controls.find((c) => found[c.name]);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const [name, email, subject, message] = controls.map((c) => c.value.trim());
    const body = `De : ${name} (${email})\n\n${message}`;
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form className="panel contact-form" onSubmit={handleSubmit} noValidate data-reveal="right">
      {FIELDS.map(({ name, label, type, autoComplete, full }) => {
        const props = {
          id: `contact-${name}`,
          name,
          className: 'input',
          required: true,
          'aria-invalid': Boolean(errors[name]),
          'aria-describedby': `contact-${name}-erreur`,
        };
        return (
          <div key={name} className={full ? 'field full' : 'field'}>
            <label htmlFor={props.id}>{label}</label>
            {type === 'area' ? (
              <textarea {...props} rows={6} />
            ) : (
              <input {...props} type={type} autoComplete={autoComplete} />
            )}
            <p className="error" id={`contact-${name}-erreur`}>
              {errors[name]}
            </p>
          </div>
        );
      })}
      <div className="full actions">
        <button type="submit" className="btn magnet">
          <i className="uil uil-message" aria-hidden="true" />
          Ouvrir dans ma messagerie
        </button>
      </div>
      <p className="full note" role="status">
        {sent
          ? `Si rien ne s'est ouvert, écrivez directement à ${recipient}. Votre texte est conservé.`
          : "Votre logiciel de messagerie s'ouvrira avec le message prérempli."}
      </p>
    </form>
  );
}
