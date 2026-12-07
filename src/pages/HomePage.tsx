import { HeroScene } from '../components/HeroScene';
import { PlaceExplorer } from '../components/PlaceExplorer';
import { WhyNomad } from '../components/WhyNomad';

export function HomePage() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      <HeroScene onExploreClick={() => scrollTo('explore-india')} onWhyClick={() => scrollTo('why-nomad')} />
      <WhyNomad />
      <PlaceExplorer />
    </div>
  );
}
