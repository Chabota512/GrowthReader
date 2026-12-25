import FeatureCard from '../FeatureCard';
import { Lightbulb, Wrench, Target } from 'lucide-react';

export default function FeatureCardExample() {
  return (
    <div className="grid grid-cols-2 gap-4 p-4">
      <FeatureCard
        title="Key Insights"
        icon={Lightbulb}
        onClick={() => console.log('Insights clicked')}
        onPin={() => console.log('Pin toggled')}
      />
      <FeatureCard
        title="Practice Tools"
        icon={Wrench}
        locked={true}
        progress={65}
        onClick={() => console.log('Tools clicked')}
      />
      <FeatureCard
        title="Goal Tracker"
        icon={Target}
        pinned={true}
        onClick={() => console.log('Goals clicked')}
        onPin={() => console.log('Pin toggled')}
      />
    </div>
  );
}
