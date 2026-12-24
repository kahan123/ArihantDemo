import { Navigate, useParams } from 'react-router-dom';
import { familyBySlug, KINDS } from '../lib/catalog.js';
import Bay from '../ui/Bay.jsx';
import { Crumbs, Head, Page } from '../ui/bits.jsx';
import { CarSpots } from '../ui/Fitment.jsx';
import Lost from './Lost.jsx';
import '../shop.css';

export default function Family() {
  const { family: slug } = useParams();
  const family = familyBySlug(slug);
  if (!family) {
    const kind = KINDS.find((k) => k.slug === slug);
    return kind ? <Navigate to={`/${kind.family}/${kind.slug}`} replace /> : <Lost />;
  }
  const kinds = KINDS.filter((k) => k.family === slug);
  return (
    <Page title={family.title}>
      <Crumbs path={[['Shop', '/shop'], [family.title]]} />
      <div className="family-hero"><Head sub={family.line}>{family.title}</Head><CarSpots slugs={kinds.map((k) => k.slug)} /></div>
      <ul className="bays">{kinds.map((k) => <Bay key={k.slug} kind={k} />)}</ul>
    </Page>
  );
}
