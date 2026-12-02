import ProfileCard from './ProfileCard.jsx';
import HowItWorks from './HowItWorks.jsx';
import CampusInfo from './CampusInfo.jsx';

export default function Sidebar() {
  return (
    <aside className="space-y-6">
      <ProfileCard />
      <HowItWorks />
      <CampusInfo />
    </aside>
  );
}
