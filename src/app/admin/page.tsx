'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MAX_IMAGE_BYTES } from '@/lib/uploads';

interface Item {
  _key: number;
  _new?: boolean;
  name?: string;
  text?: string;
  hidden?: boolean;
}

interface Rec {
  _key: number;
  _new?: boolean;
  items?: Item[];
  [field: string]: unknown;
}

interface Field {
  key: string;
  label: string;
  type?: 'text' | 'area' | 'email' | 'tel' | 'url' | 'kind' | 'image';
  help?: string;
  required?: boolean;
}

interface Section {
  name: string;
  desc: string;
  fields: Field[];
  /** Set for sections holding a list of entries, e.g. "un projet". */
  one?: string;
  items?: { legend: string; one: string; key: 'name' | 'text' };
}

const ICON: Field = { key: 'icon', label: 'Icône', help: 'Nom Unicons, par exemple uil-star' };

const SECTIONS = {
  profile: {
    name: 'Profil',
    desc: 'Accueil, coordonnées et CV.',
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'subtitle', label: 'Sous-titre' },
      { key: 'description', label: 'Description', type: 'area' },
      { key: 'phone', label: 'Téléphone', type: 'tel' },
      { key: 'email', label: 'E-mail', type: 'email', required: true },
      { key: 'location', label: 'Localisation' },
      { key: 'cvUrl', label: 'Lien du CV', help: 'Chemin dans /public, par exemple /pdf/mon-cv.pdf' },
      { key: 'linkedin', label: 'LinkedIn', type: 'url' },
      { key: 'github', label: 'GitHub', type: 'url' },
    ],
  },
  about: {
    name: 'À propos',
    desc: 'Présentation et chiffres clés.',
    fields: [
      { key: 'description', label: 'Description', type: 'area', required: true },
      { key: 'yearsExp', label: "Années d'expérience" },
      { key: 'projectsCount', label: 'Projets réalisés' },
      { key: 'certifications', label: 'Certifications' },
      { key: 'imageUrl', label: 'Image', help: 'Chemin dans /public' },
    ],
  },
  skills: {
    name: 'Compétences',
    desc: 'Groupes de compétences.',
    one: 'un groupe',
    fields: [{ key: 'title', label: 'Titre', required: true }, { key: 'subtitle', label: 'Sous-titre' }, ICON],
    items: { legend: 'Compétences', one: 'une compétence', key: 'name' },
  },
  qualifications: {
    name: 'Qualifications',
    desc: 'Formation et expérience.',
    one: 'une entrée',
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'type', label: 'Type', type: 'kind' },
      { key: 'subtitle', label: 'Sous-titre' },
      { key: 'date', label: 'Date' },
    ],
  },
  services: {
    name: 'Services',
    desc: 'Ce que vous proposez.',
    one: 'un service',
    fields: [
      { key: 'titleLine1', label: 'Titre, ligne 1', required: true },
      { key: 'titleLine2', label: 'Titre, ligne 2' },
      ICON,
    ],
    items: { legend: 'Points', one: 'un point', key: 'text' },
  },
  portfolio: {
    name: 'Portfolio',
    desc: 'Projets affichés sur le site.',
    one: 'un projet',
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'link', label: 'Lien GitHub', type: 'url' },
      { key: 'liveUrl', label: 'Lien du site déployé', type: 'url', help: 'Laissez vide si le projet n’est pas en ligne.' },
      { key: 'videoUrl', label: 'Lien de la vidéo de démo', type: 'url', help: 'YouTube, Google Drive… Laissez vide sans vidéo.' },
      { key: 'description', label: 'Description', type: 'area' },
      { key: 'stack', label: 'Technologies', help: 'Séparées par des virgules' },
      {
        key: 'image',
        label: 'Capture du projet',
        type: 'image',
        help: 'PNG, JPG ou WebP, 4 Mo maximum. Sans capture, une vignette colorée est affichée.',
      },
    ],
  },
} satisfies Record<string, Section>;

type SectionId = keyof typeof SECTIONS;
const IDS = Object.keys(SECTIONS) as SectionId[];
const section = (id: SectionId): Section => SECTIONS[id];

let nextKey = 0;

/** Normalises an API answer to a list of keyed records (single-record sections hold one). */
function toRecords(data: unknown): Rec[] {
  const list = Array.isArray(data) ? data : [data ?? {}];
  return list.map((rec) => ({
    ...rec,
    _key: nextKey++,
    ...(rec.items && { items: rec.items.map((item: Item) => ({ ...item, _key: nextKey++ })) }),
  }));
}

const str = (value: unknown) => (typeof value === 'string' ? value : '');
const heading = (rec: Rec) =>
  [rec.title, rec.titleLine1, rec.titleLine2].map(str).filter(Boolean).join(' ') || 'Sans titre';

function summaryInfo(rec: Rec) {
  if (rec.items) {
    const count = `${rec.items.length} élément${rec.items.length > 1 ? 's' : ''}`;
    const hiddenCount = rec.items.filter((item) => item.hidden).length;
    return hiddenCount ? `${count}, dont ${hiddenCount} masqué${hiddenCount > 1 ? 's' : ''}` : count;
  }
  if (rec.type) return rec.type === 'work' ? 'Travail' : 'Éducation';
  return '';
}

async function request(id: SectionId, init?: RequestInit) {
  const res = await fetch(`/api/admin/${id}`, init);
  if (res.status === 401) throw new Error('Session expirée. Reconnectez-vous dans un autre onglet, puis réessayez.');
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error ?? 'Le serveur a rencontré une erreur.');
  return toRecords(body);
}

interface FieldInputProps {
  field: Field;
  rec: Rec;
  onChange: (value: string) => void;
  onUpload: (file: File) => void;
}

function FieldInput({ field, rec, onChange, onUpload }: FieldInputProps) {
  const id = `f-${rec._key}-${field.key}`;
  const props = {
    id,
    className: 'input',
    value: str(rec[field.key]),
    required: field.required,
    'aria-describedby': field.help ? `${id}-aide` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onChange(e.target.value),
  };
  return (
    <div className={field.type === 'area' || field.type === 'image' ? 'field wide' : 'field'}>
      <label htmlFor={id}>{field.label}</label>
      {field.type === 'area' ? (
        <textarea {...props} rows={4} />
      ) : field.type === 'kind' ? (
        <select {...props}>
          <option value="education">Éducation</option>
          <option value="work">Travail</option>
        </select>
      ) : field.type === 'image' ? (
        <div className="shot">
          {props.value && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={props.value} alt="Capture actuelle" />
              <button type="button" className="btn ghost" onClick={() => onChange('')}>
                Retirer la capture
              </button>
            </>
          )}
          <input
            id={id}
            className="input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-describedby={props['aria-describedby']}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ''; // lets the same file be chosen again after an error
              if (file) onUpload(file);
            }}
          />
        </div>
      ) : (
        <input {...props} type={field.type ?? 'text'} autoFocus={rec._new && field.required} />
      )}
      {field.help && (
        <p className="note" id={`${id}-aide`}>
          {field.help}
        </p>
      )}
    </div>
  );
}

interface Confirmation {
  title: string;
  text: string;
  action: string;
  run: () => void;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [saved, setSaved] = useState<Record<SectionId, Rec[]> | null>(null);
  const [tab, setTab] = useState<SectionId>('profile');
  const [draft, setDraft] = useState<Rec[]>([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState<{ text: string; kind: 'ok' | 'error' } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const current = section(tab);
  const saving = busy !== '';

  const load = useCallback(
    () =>
      Promise.all(IDS.map((id) => request(id))).then(
        (results) => {
          const all = Object.fromEntries(IDS.map((id, i) => [id, results[i]])) as Record<SectionId, Rec[]>;
          setSaved(all);
          setDraft(all.profile);
          setLoadError('');
        },
        (error: Error) => setLoadError(error.message)
      ),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const ask = (next: Confirmation) => {
    setConfirmation(next);
    dialog.current?.showModal();
  };

  const change = (next: Rec[]) => {
    setDraft(next);
    setDirty(true);
    setMessage(null);
  };
  const changeRec = (key: number, patch: Partial<Rec>) =>
    change(draft.map((rec) => (rec._key === key ? { ...rec, ...patch } : rec)));

  const open = (id: SectionId) => {
    if (!saved) return;
    setTab(id);
    setDraft(saved[id]);
    setDirty(false);
    setMessage(null);
    title.current?.focus();
  };

  const leave = (run: () => void) =>
    dirty
      ? ask({
          title: 'Quitter sans enregistrer ?',
          text: 'Vos modifications de cette section seront perdues.',
          action: 'Quitter',
          run,
        })
      : run();

  const logout = async () => {
    try {
      const res = await fetch('/api/admin/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      router.push('/admin/login');
    } catch {
      setMessage({ text: 'La déconnexion a échoué, réessayez.', kind: 'error' });
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saved || saving) return;

    const invalid = form.current?.querySelector<HTMLInputElement>('input:invalid, textarea:invalid');
    if (invalid) {
      // A field inside a closed entry cannot be focused: open it first.
      const entry = invalid.closest('details');
      if (entry) entry.open = true;
      invalid.reportValidity();
      setMessage({ text: 'Un champ est à corriger.', kind: 'error' });
      return;
    }

    setBusy('Enregistrement…');
    setMessage(null);
    try {
      const records = await request(tab, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(current.one ? draft : draft[0]),
      });
      setSaved({ ...saved, [tab]: records });
      setDraft(records);
      setDirty(false);
      setMessage({ text: 'Enregistré', kind: 'ok' });
    } catch (error) {
      const reason = error instanceof TypeError ? 'Connexion impossible.' : (error as Error).message;
      setMessage({ text: `Échec de l'enregistrement. ${reason} Vos modifications sont conservées.`, kind: 'error' });
    } finally {
      setBusy('');
    }
  };

  // The form is locked while the image is sent, so `draft` cannot change meanwhile.
  const upload = async (rec: Rec, key: string, file: File) => {
    // Checked here too: above 4.5 MB the host refuses the request before it reaches our code.
    if (file.size > MAX_IMAGE_BYTES) {
      setMessage({ text: "Échec de l'envoi. L'image dépasse 4 Mo.", kind: 'error' });
      return;
    }
    setBusy("Envoi de l'image…");
    setMessage(null);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body });
      const answer = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          res.status === 401 ? 'Session expirée. Reconnectez-vous dans un autre onglet.' : answer?.error
        );
      }
      changeRec(rec._key, { [key]: answer.url });
    } catch (error) {
      const reason = error instanceof TypeError ? 'Connexion impossible.' : (error as Error).message;
      setMessage({ text: `Échec de l'envoi. ${reason}`, kind: 'error' });
    } finally {
      setBusy('');
    }
  };

  const addRecord = () =>
    change([
      ...draft,
      {
        _key: nextKey++,
        _new: true,
        ...(tab === 'qualifications' && { type: 'education' }),
        ...(current.items && { items: [] }),
      },
    ]);

  const removeRecord = (rec: Rec) =>
    ask({
      title: `Supprimer « ${heading(rec)} » ?`,
      text: "L'élément sera retiré du site quand vous enregistrerez.",
      action: 'Supprimer',
      run: () => {
        change(draft.filter((other) => other._key !== rec._key));
        title.current?.focus();
      },
    });

  const renderFields = (rec: Rec) => (
    <div className="fields">
      {current.fields.map((field) => (
        <FieldInput
          key={field.key}
          field={field}
          rec={rec}
          onChange={(value) => changeRec(rec._key, { [field.key]: value })}
          onUpload={(file) => upload(rec, field.key, file)}
        />
      ))}
    </div>
  );

  const renderItems = (rec: Rec) => {
    const config = current.items;
    if (!config) return null;
    const items = rec.items ?? [];
    return (
      <fieldset className="items">
        <legend>{config.legend}</legend>
        {items.map((item, i) => {
          const value = item[config.key] ?? '';
          return (
            <div className={item.hidden ? 'row is-hidden' : 'row'} key={item._key}>
              <input
                className="input"
                aria-label={`${config.legend}, ligne ${i + 1}${item.hidden ? ', masquée sur le site' : ''}`}
                value={value}
                autoFocus={item._new}
                onChange={(e) =>
                  changeRec(rec._key, {
                    items: items.map((other) =>
                      other._key === item._key ? { ...other, [config.key]: e.target.value } : other
                    ),
                  })
                }
              />
              <button
                type="button"
                className="btn ghost"
                aria-label={`${item.hidden ? 'Afficher' : 'Masquer'} ${value || `la ligne ${i + 1}`} sur le site`}
                onClick={() =>
                  changeRec(rec._key, {
                    items: items.map((other) =>
                      other._key === item._key ? { ...other, hidden: !other.hidden } : other
                    ),
                  })
                }
              >
                <i className={`uil ${item.hidden ? 'uil-eye' : 'uil-eye-slash'}`} aria-hidden="true" />
                {item.hidden ? 'Afficher' : 'Masquer'}
              </button>
              <button
                type="button"
                className="btn ghost"
                aria-label={`Retirer ${value || `la ligne ${i + 1}`}`}
                onClick={() => changeRec(rec._key, { items: items.filter((other) => other._key !== item._key) })}
              >
                Retirer
              </button>
            </div>
          );
        })}
        <button
          type="button"
          className="btn ghost"
          onClick={() => changeRec(rec._key, { items: [...items, { _key: nextKey++, _new: true }] })}
        >
          Ajouter {config.one}
        </button>
      </fieldset>
    );
  };

  return (
    <div className="admin-app">
      <aside>
        <strong>Admin — Portfolio</strong>
        <nav className="tabs" aria-label="Sections">
          {IDS.map((id) => (
            <button
              key={id}
              type="button"
              disabled={!saved || saving}
              aria-current={id === tab ? 'page' : undefined}
              onClick={() => id !== tab && leave(() => open(id))}
            >
              {SECTIONS[id].name}
              {saved && section(id).one && <span className="note">{saved[id].length}</span>}
            </button>
          ))}
        </nav>
        <div className="foot">
          <a className="btn ghost" href="/" target="_blank">
            Voir le site
          </a>
          <button type="button" className="btn ghost" onClick={() => leave(logout)}>
            Déconnexion
          </button>
        </div>
      </aside>

      <main>
        <h1 ref={title} tabIndex={-1}>
          {current.name}
        </h1>
        <p className="note">{current.desc}</p>

        {loadError ? (
          <div className="card empty" role="alert">
            <h2>Chargement impossible</h2>
            <p>{loadError}</p>
            <button type="button" className="btn" onClick={load}>
              Réessayer
            </button>
          </div>
        ) : !saved ? (
          <div role="status">
            <p className="note">Chargement…</p>
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        ) : (
          <form id="section-form" ref={form} onSubmit={save} noValidate>
            <fieldset disabled={saving}>
              {current.one ? (
                <>
                  {draft.length === 0 && (
                    <div className="card empty">
                      <h2>Rien ici pour l&apos;instant</h2>
                      <p>Ajoutez {current.one} pour l&apos;afficher sur le site.</p>
                    </div>
                  )}
                  {draft.map((rec) => (
                    <details className={rec.hidden ? 'card is-hidden' : 'card'} key={rec._key} open={rec._new}>
                      <summary>
                        <i className="uil uil-angle-down" aria-hidden="true" />
                        <span>{heading(rec)}</span>
                        {rec.hidden === true && <span className="badge">Masqué</span>}
                        <span className="note">{summaryInfo(rec)}</span>
                      </summary>
                      <div className="inner">
                        {renderFields(rec)}
                        {renderItems(rec)}
                        <div className="end">
                          <p className="note">
                            {rec.hidden ? "Masqué : visible ici, absent du site." : 'Affiché sur le site.'}
                          </p>
                          <button
                            type="button"
                            className="btn ghost"
                            onClick={() => changeRec(rec._key, { hidden: !rec.hidden })}
                          >
                            <i className={`uil ${rec.hidden ? 'uil-eye' : 'uil-eye-slash'}`} aria-hidden="true" />
                            {rec.hidden ? 'Afficher sur le site' : 'Masquer du site'}
                          </button>
                          <button type="button" className="btn danger" onClick={() => removeRecord(rec)}>
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </details>
                  ))}
                  <button type="button" className="btn ghost" onClick={addRecord}>
                    Ajouter {current.one}
                  </button>
                </>
              ) : (
                draft[0] && <div className="card">{renderFields(draft[0])}</div>
              )}
            </fieldset>
          </form>
        )}
      </main>

      <div className="savebar">
        <p role="status" data-kind={message?.kind}>
          {busy || (message?.text ?? (dirty ? 'Modifications non enregistrées' : 'Aucune modification'))}
        </p>
        <button
          type="button"
          className="btn ghost"
          disabled={!dirty || saving}
          onClick={() =>
            ask({
              title: 'Annuler les modifications ?',
              text: 'La section reviendra à sa dernière version enregistrée.',
              action: 'Annuler les modifications',
              run: () => open(tab),
            })
          }
        >
          Annuler
        </button>
        <button type="submit" form="section-form" className="btn" disabled={!dirty || saving}>
          Enregistrer
        </button>
      </div>

      <dialog ref={dialog} aria-labelledby="confirm-title">
        <h2 id="confirm-title">{confirmation?.title}</h2>
        <p>{confirmation?.text}</p>
        <div>
          <button type="button" className="btn ghost" onClick={() => dialog.current?.close()}>
            Retour
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              dialog.current?.close();
              confirmation?.run();
            }}
          >
            {confirmation?.action}
          </button>
        </div>
      </dialog>
    </div>
  );
}
