import { getServices } from '@/lib/content';

export default async function Services() {
  const services = await getServices();
  if (!services.length) return null;

  return (
    <section className="section wrap" id="services" aria-labelledby="t-services">
      <div className="head">
        <h2 id="t-services">Services</h2>
        <p>Ce que j&apos;offre.</p>
      </div>
      <div className="grid">
        {services.map((service) => (
          <article className="card" key={service.id}>
            <div className="card-head">
              <i className={`uil ${service.icon}`} aria-hidden="true" />
              <h3>
                {service.titleLine1} {service.titleLine2}
              </h3>
            </div>
            <ul className="checks">
              {service.items.map((item) => (
                <li key={item.id}>
                  <i className="uil uil-check" aria-hidden="true" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
