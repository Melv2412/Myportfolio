import { getSkillGroups } from '@/lib/content';

export default async function Skills() {
  const groups = await getSkillGroups();
  if (!groups.length) return null;

  return (
    <section className="section wrap" id="competences" aria-labelledby="t-competences">
      <div className="head">
        <h2 id="t-competences">Compétences</h2>
        <p>Les technologies et outils que j&apos;utilise.</p>
      </div>
      <div className="grid two">
        {groups.map((group) => (
          <article className="card" key={group.id}>
            <div className="card-head">
              <i className={`uil ${group.icon}`} aria-hidden="true" />
              <div>
                <h3>{group.title}</h3>
                <p className="note">{group.subtitle}</p>
              </div>
            </div>
            <ul className="tags large">
              {group.items.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
