import React from 'react';
import {
  Atom,
  Brain,
  Cpu,
  Globe,
  Landmark,
  Leaf,
  Palette,
  Scale,
  Sigma,
  TrendingUp,
} from 'lucide-react';

interface DomainIconProps {
  icon: string;
  size?: number;
  color?: string;
}

export const DomainIcon: React.FC<DomainIconProps> = ({ icon, size = 18, color }) => {
  const props = { size, color, 'aria-hidden': true as const, strokeWidth: 1.9 };
  switch (icon) {
    case 'atom':
      return <Atom {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'sigma':
      return <Sigma {...props} />;
    case 'landmark':
      return <Landmark {...props} />;
    case 'brain':
      return <Brain {...props} />;
    case 'scale':
      return <Scale {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'trending-up':
      return <TrendingUp {...props} />;
    case 'palette':
      return <Palette {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    default:
      return <Atom {...props} />;
  }
};
