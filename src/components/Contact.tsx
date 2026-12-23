import { getProfile } from '@/lib/content';
import ContactForm from './ContactForm';

export default async function Contact() {
  const profile = await getProfile();
  if (!profile) return null;

  return (
    <section className="section" id="contact" aria-labelledby="t-contact">
      <div className="wrap">
        <div className="head" data-reveal>
          <span className="kicker">Échangeons</span>
          <h2 id="t-contact">Me contacter</h2>
        </div>
        <div className="contact">
          <div className="panel hi" data-reveal="left">
            <div className="cube3d" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <h3>Un projet, une question ?</h3>
            <p>Écrivez-moi, je vous réponds par e-mail.</p>
            <ul className="info">
              <li>
                <a href={`mailto:${profile.email}`}>
                  <i className="uil uil-envelope" aria-hidden="true" />
                  <span>
                    <small>E-mail</small>
                    {profile.email}
                  </span>
                </a>
              </li>
              {profile.phone && (
                <li>
                  <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>
                    <i className="uil uil-phone" aria-hidden="true" />
                    <span>
                      <small>Téléphone</small>
                      {profile.phone}
                    </span>
                  </a>
                </li>
              )}
              {profile.location && (
                <li>
                  <span>
                    <i className="uil uil-map-marker" aria-hidden="true" />
                    <span>
                      <small>Localisation</small>
                      {profile.location}
                    </span>
                  </span>
                </li>
              )}
            </ul>
            <div className="socials">
              {profile.github && (
                <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (nouvel onglet)">
                  <i className="uil uil-github-alt" aria-hidden="true" />
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (nouvel onglet)">
                  <i className="uil uil-linkedin-alt" aria-hidden="true" />
                </a>
              )}
            </div>
            {profile.cvUrl && (
              <div className="cv">
                <a className="btn ghost magnet" href={profile.cvUrl} download>
                  <i className="uil uil-file-download-alt" aria-hidden="true" />
                  Télécharger le CV
                </a>
              </div>
            )}
          </div>
          <ContactForm recipient={profile.email} />
        </div>
      </div>
    </section>
  );
}
