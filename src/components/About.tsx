import { getAboutInfo } from '@/lib/content';

export default async function About() {
  const about = await getAboutInfo();
  if (!about) return null;

  return (
    <section className="section wrap" id="a-propos" aria-labelledby="t-apropos">
      <div className="about">
        {/* Path is free text from the admin, so next/image's host allowlist would not fit. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {about.imageUrl && <img src={about.imageUrl} alt="" loading="lazy" />}
        <div>
          <h2 id="t-apropos">À propos</h2>
          <p>{about.description}</p>
        </div>
      </div>
    </section>
  );
}
