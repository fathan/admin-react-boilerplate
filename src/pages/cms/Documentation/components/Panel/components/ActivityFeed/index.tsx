import AppActivityFeed, { ActivityItem } from "@/components/shared/organisms/AppActivityFeed";

const items: ActivityItem[] = [
  { id: 1, user: "Fathan Rohman", action: "edited", target: "Home Page", time: "2 hours ago" },
  { id: 2, user: "Shinta Wulandari", action: "created", target: "Blog Post", time: "4 hours ago" },
  { id: 3, user: "Daniel Wijaya", action: "published", target: "About Us", time: "6 hours ago" },
];

const DocPanelActivityFeed = () => {
  return (
    <div className="flex flex-col gap-6">
      <AppActivityFeed items={items} />
      <AppActivityFeed title="Empty state" items={[]} emptyText="No activity in the last 7 days." />
    </div>
  );
};

export default DocPanelActivityFeed;
