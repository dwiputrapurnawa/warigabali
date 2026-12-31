type Copy = { id: string; en: string };

function Localized({ id, en }: Copy) {
  return <><span className="id-only">{id}</span><span className="en-only" lang="en">{en}</span></>;
}

export function SectionHeading({ eyebrow, title, description }: {
  eyebrow: Copy;
  title: Copy;
  description: Copy;
}) {
  return (
    <header className="section-heading">
      <p className="section-eyebrow"><Localized {...eyebrow} /></p>
      <h1><Localized {...title} /></h1>
      <p className="section-description"><Localized {...description} /></p>
    </header>
  );
}
