import { getProfile } from '@/lib/content';
import ContactForm from './ContactForm';

export default async function Contact() {
  const profile = await getProfile();
  if (!profile) return null;

  return (
    <section className="section wrap" id="contact" aria-labelledby="t-contact">
      <div className="head">
        <h2 id="t-contact">Me contacter</h2>
      </div>
      <div className="contact">
        <ul>
          <li>
            <a href={`mailto:${profile.email}`}>
              <i className="uil uil-envelope" aria-hidden="true" />
              {profile.email}
            </a>
          </li>
          {profile.phone && (
            <li>
              <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>
                <i className="uil uil-phone" aria-hidden="true" />
                {profile.phone}
              </a>
            </li>
          )}
          <li>
            <span>
              <i className="uil uil-map-marker" aria-hidden="true" />
              {profile.location}
            </span>
          </li>
        </ul>
        <ContactForm recipient={profile.email} />
      </div>
    </section>
  );
}
