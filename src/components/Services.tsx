import type { CSSProperties } from 'react';
import { getServices } from '@/lib/content';

export default async function Services() {
  const services = await getServices();
  if (!services.length) return null;

  return (
    <section className="section" id="services" aria-labelledby="t-services">
      <div className="wrap">
        <div className="head" data-reveal>
          <span className="kicker">Offre</span>
          <h2 id="t-services">Services</h2>
          <p>Ce que j&apos;offre.</p>
        </div>
        <div className="svc">
          {services.map((service, i) => (
            <article className="service" key={service.id} data-tilt="" data-reveal="" style={{ '--d': i } as CSSProperties}>
              <span className="num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="ic">
                <i className={`uil ${service.icon}`} aria-hidden="true" />
              </span>
              <h3>
                {service.titleLine1} {service.titleLine2}
              </h3>
              <ul>
                {service.items.map((item) => (
                  <li key={item.id}>
                    <i className="uil uil-check-circle" aria-hidden="true" />
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
