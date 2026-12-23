import { getQualifications } from '@/lib/content';

export default async function Qualification() {
  const { education, work } = await getQualifications();
  const columns = [
    { title: 'Formation', entries: education },
    { title: 'Expérience', entries: work },
  ].filter(({ entries }) => entries.length > 0); // a column with every entry hidden is left out
  if (!columns.length) return null;

  return (
    <section className="section wrap" id="parcours" aria-labelledby="t-parcours">
      <div className="head">
        <h2 id="t-parcours">Parcours</h2>
      </div>
      <div className="cols">
        {columns.map(({ title, entries }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ol className="timeline">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <h4>{entry.title}</h4>
                  <p>{entry.subtitle}</p>
                  <small>{entry.date}</small>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
