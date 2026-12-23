import { usePageTitle } from '@/hooks/shared/usePageTitle';
import { Users, FileText, Eye, Folder } from 'lucide-react';

import UIPageHeader from '@/components/shared/molecules/UIPageHeader';
import UIStatCard from '@/components/shared/molecules/UIStatCard';
import UIQuickAction from '@/components/shared/molecules/UIQuickAction';
import AppActivityFeed, { ActivityItem } from '@/components/shared/organisms/AppActivityFeed';

const recentActivities: ActivityItem[] = [
  { id: 1, user: 'Fathan Rohman', action: 'edited', target: 'Home Page', time: '2 hours ago' },
  { id: 2, user: 'Shinta Wulandari', action: 'created', target: 'Blog Post', time: '4 hours ago' },
  { id: 3, user: 'Daniel Wijaya', action: 'published', target: 'About Us', time: '6 hours ago' },
];

const CmsDashboard = () => {
  usePageTitle("Dashboard");

  const stats = [
    { icon: Users, label: 'Total Users', value: '1,234', change: 12 },
    { icon: FileText, label: 'Pages', value: '56', change: 8 },
    { icon: Eye, label: 'Posts', value: '12.5K', change: -3 },
  ];

  const quickActions = [
    { label: 'New Page', icon: FileText },
    { label: 'New Posts', icon: FileText },
    { label: 'Manage Users', icon: Users },
    { label: 'Documentations', icon: Folder },
  ];

  return (
    <div>
      <UIPageHeader title="Dashboard" description="Welcome back, Admin" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, index) => (
          <UIStatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AppActivityFeed items={recentActivities} />

        <div className="bg-white dark:bg-dark-surface p-6 rounded-lg border border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold mb-4">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action, index) => (
              <UIQuickAction
                key={index}
                icon={action.icon}
                label={action.label}
                onClick={() => console.log(`Clicked ${action.label}`)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CmsDashboard;
