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
  icon: string;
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
    icon: 'uil-user-circle',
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
    icon: 'uil-info-circle',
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
    icon: 'uil-layer-group',
    desc: 'Groupes de compétences.',
    one: 'un groupe',
    fields: [{ key: 'title', label: 'Titre', required: true }, { key: 'subtitle', label: 'Sous-titre' }, ICON],
    items: { legend: 'Compétences', one: 'une compétence', key: 'name' },
  },
  qualifications: {
    name: 'Qualifications',
    icon: 'uil-graduation-cap',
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
    icon: 'uil-apps',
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
    icon: 'uil-briefcase-alt',
    desc: 'Projets affichés sur le site. Le projet mis en avant apparaît en grand en tête de section.',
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

// The schema's default project image is a portrait: it means "no screenshot yet".
const DEFAULT_IMAGE = '/img/about.jpg';
const OUT_MS = 260;
const IN_MS = 450;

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
const screenshot = (rec: Rec) => {
  const image = str(rec.image);
  return image && image !== DEFAULT_IMAGE ? image : '';
};
const isWeb = (value: unknown) => /^https?:\/\//i.test(str(value));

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

/** A two-faced coin that turns over in 3D; the pressed state is the back face. */
function Flip({
  pressed,
  label,
  front,
  back,
  small,
  lit,
  onClick,
}: {
  pressed: boolean;
  label: string;
  front: string;
  back: string;
  small?: boolean;
  /** Pressed means "on" (accent face) instead of "off". */
  lit?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={['flip', small && 'small', lit && 'lit'].filter(Boolean).join(' ')}
      aria-pressed={pressed}
      aria-label={small ? label : undefined}
      onClick={onClick}
    >
      <span className="coin" aria-hidden="true">
        <span>
          <i className={`uil ${front}`} />
        </span>
        <span>
          <i className={`uil ${back}`} />
        </span>
      </span>
      {!small && label}
    </button>
  );
}

/** How the project card will look on the site, links included only when filled. */
function Preview({ rec }: { rec: Rec }) {
  const image = screenshot(rec);
  const links = [
    { show: isWeb(rec.liveUrl), label: 'Voir le site' },
    { show: isWeb(rec.videoUrl), label: 'Voir la démo' },
    { show: isWeb(rec.link), label: 'Voir le code' },
  ].filter((link) => link.show);
  return (
    <div className="preview" aria-label="Aperçu sur le site">
      <div className="mini" aria-hidden="true">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" />
        ) : (
          <span className="ph">
            <i className="uil uil-image" />
          </span>
        )}
        <b>{heading(rec)}</b>
        <span className="l">
          {links.map((link, i) => (
            <span key={link.label} className={i ? 'g' : undefined}>
              {link.label}
            </span>
          ))}
        </span>
      </div>
      <p className="note">
        Aperçu de la carte sur le site.{' '}
        {links.length
          ? 'Seuls les liens remplis sont affichés.'
          : 'Aucun lien rempli : la carte s’affichera sans bouton.'}
      </p>
    </div>
  );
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
  /** A gentler way out, e.g. hiding instead of deleting. */
  alt?: { label: string; run: () => void };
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
  const [turn, setTurn] = useState<{ phase: '' | 'out' | 'in'; dir: number }>({ phase: '', dir: 1 });
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const timers = useRef<number[]>([]);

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
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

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

  /** Shows a section; another tab turns in 3D like a page, towards the side it sits on. */
  const open = (id: SectionId) => {
    if (!saved) return;
    const show = () => {
      setTab(id);
      setDraft(saved[id]);
      setDirty(false);
      setMessage(null);
      title.current?.focus();
    };
    timers.current.forEach(clearTimeout);
    timers.current.length = 0;
    if (id === tab || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTurn((t) => ({ ...t, phase: '' }));
      show();
      return;
    }
    const dir = IDS.indexOf(id) > IDS.indexOf(tab) ? 1 : -1;
    setTurn({ phase: 'out', dir });
    timers.current.push(
      window.setTimeout(() => {
        show();
        setTurn({ phase: 'in', dir });
      }, OUT_MS),
      window.setTimeout(() => setTurn({ phase: '', dir }), OUT_MS + IN_MS)
    );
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
      text: rec.hidden
        ? "L'élément sera supprimé définitivement quand vous enregistrerez."
        : "L'élément sera supprimé définitivement quand vous enregistrerez. Pour le garder ici sans l'afficher, masquez-le plutôt.",
      action: 'Supprimer',
      run: () => {
        change(draft.filter((other) => other._key !== rec._key));
        title.current?.focus();
      },
      ...(!rec.hidden && { alt: { label: 'Masquer du site', run: () => changeRec(rec._key, { hidden: true }) } }),
    });

  /** Only one project is shown large on the site: choosing one releases the others. */
  const toggleFeatured = (rec: Rec) =>
    change(
      draft.map((other) => ({
        ...other,
        featured: other._key === rec._key ? rec.featured !== true : false,
      }))
    );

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
          const classes = ['row', item.hidden && 'is-hidden', item._new && 'enter'].filter(Boolean).join(' ');
          return (
            <div className={classes} key={item._key}>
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
              <Flip
                small
                pressed={item.hidden === true}
                label={`Masquer ${value || `la ligne ${i + 1}`} du site`}
                front="uil-eye"
                back="uil-eye-slash"
                onClick={() =>
                  changeRec(rec._key, {
                    items: items.map((other) =>
                      other._key === item._key ? { ...other, hidden: !other.hidden } : other
                    ),
                  })
                }
              />
              <button
                type="button"
                className="btn ghost"
                aria-label={`Retirer ${value || `la ligne ${i + 1}`}`}
                onClick={() => changeRec(rec._key, { items: items.filter((other) => other._key !== item._key) })}
              >
                <i className="uil uil-trash-alt" aria-hidden="true" />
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
          <i className="uil uil-plus" aria-hidden="true" />
          Ajouter {config.one}
        </button>
      </fieldset>
    );
  };

  const status = busy || (message?.text ?? (dirty ? 'Modifications non enregistrées' : 'Aucune modification'));
  const statusIcon = busy
    ? 'uil-sync'
    : message?.kind === 'ok'
      ? 'uil-check-circle'
      : message?.kind === 'error'
        ? 'uil-exclamation-triangle'
        : 'uil-pen';

  return (
    <div className="admin-app">
      <aside>
        <strong className="brand">
          <span className="logo" aria-hidden="true">
            <i className="uil uil-setting" />
          </span>
          Admin du portfolio
        </strong>
        <nav className="tabs" aria-label="Sections">
          {IDS.map((id) => (
            <button
              key={id}
              type="button"
              disabled={!saved || saving}
              aria-current={id === tab ? 'page' : undefined}
              onClick={() => id !== tab && leave(() => open(id))}
            >
              <i className={`uil ${SECTIONS[id].icon}`} aria-hidden="true" />
              {SECTIONS[id].name}
              {saved && section(id).one && <span className="count">{saved[id].length}</span>}
            </button>
          ))}
        </nav>
        <div className="foot">
          <a className="btn ghost" href="/" target="_blank">
            <i className="uil uil-external-link-alt" aria-hidden="true" />
            Voir le site
          </a>
          <button type="button" className="btn ghost" onClick={() => leave(logout)}>
            <i className="uil uil-signout" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main>
        <div className="scene">
          <div
            className={`view ${turn.phase}`}
            style={{ '--dir': turn.dir } as React.CSSProperties}
          >
            <h1 ref={title} tabIndex={-1}>
              {current.name}
            </h1>
            <p className="note lead">{current.desc}</p>

            {loadError ? (
              <div className="card empty" role="alert">
                <i className="uil uil-cloud-slash" aria-hidden="true" />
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
                    <div className="list">
                      {draft.length === 0 && (
                        <div className="card empty">
                          <i className={`uil ${current.icon}`} aria-hidden="true" />
                          <h2>Rien ici pour l&apos;instant</h2>
                          <p>Ajoutez {current.one} pour l&apos;afficher sur le site.</p>
                        </div>
                      )}
                      {draft.map((rec) => {
                        const thumb = tab === 'portfolio' ? screenshot(rec) : '';
                        return (
                          <details
                            className={rec.hidden ? 'card is-hidden' : 'card'}
                            key={rec._key}
                            open={rec._new}
                          >
                            <summary>
                              <i className="uil uil-angle-down chev" aria-hidden="true" />
                              {thumb && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img className="thumb" src={thumb} alt="" />
                              )}
                              <span className="t">{heading(rec)}</span>
                              {rec.featured === true && (
                                <span className="badge star">
                                  <i className="uil uil-star" aria-hidden="true" />
                                  Mis en avant
                                </span>
                              )}
                              {rec.hidden === true && (
                                <span className="badge">
                                  <i className="uil uil-eye-slash" aria-hidden="true" />
                                  Masqué
                                </span>
                              )}
                              <span className="note">{summaryInfo(rec)}</span>
                            </summary>
                            <div className="inner">
                              {renderFields(rec)}
                              {tab === 'portfolio' && <Preview rec={rec} />}
                              {renderItems(rec)}
                              <div className="end">
                                <p className="note">
                                  {rec.hidden ? 'Masqué : visible ici, absent du site.' : 'Affiché sur le site.'}
                                </p>
                                {tab === 'portfolio' && (
                                  <Flip
                                    pressed={rec.featured === true}
                                    label="Mettre en avant"
                                    lit
                                    front="uil-star"
                                    back="uil-star"
                                    onClick={() => toggleFeatured(rec)}
                                  />
                                )}
                                <Flip
                                  pressed={rec.hidden === true}
                                  label="Masquer du site"
                                  front="uil-eye"
                                  back="uil-eye-slash"
                                  onClick={() => changeRec(rec._key, { hidden: !rec.hidden })}
                                />
                                <button type="button" className="btn danger" onClick={() => removeRecord(rec)}>
                                  <i className="uil uil-trash-alt" aria-hidden="true" />
                                  Supprimer
                                </button>
                              </div>
                            </div>
                          </details>
                        );
                      })}
                      <button type="button" className="btn ghost add" onClick={addRecord}>
                        <i className="uil uil-plus" aria-hidden="true" />
                        Ajouter {current.one}
                      </button>
                    </div>
                  ) : (
                    draft[0] && <div className="card">{renderFields(draft[0])}</div>
                  )}
                </fieldset>
              </form>
            )}
          </div>
        </div>
      </main>

      <div className={dirty || busy || message ? 'savebar show' : 'savebar'}>
        <p role="status" data-kind={message?.kind}>
          <i key={statusIcon} className={`uil ${statusIcon}`} aria-hidden="true" />
          {status}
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
          <i className="uil uil-save" aria-hidden="true" />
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
          {confirmation?.alt && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                dialog.current?.close();
                confirmation.alt?.run();
              }}
            >
              <i className="uil uil-eye-slash" aria-hidden="true" />
              {confirmation.alt.label}
            </button>
          )}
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
