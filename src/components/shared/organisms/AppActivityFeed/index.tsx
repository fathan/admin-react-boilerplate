import { ReactNode } from "react";
import { Card } from "@chakra-ui/react";

import BaseText from "@/components/shared/atoms/BaseText";

export interface ActivityItem {
  id: string | number;
  user: string;
  /** Verb phrase, e.g. "edited" or "created". */
  action: string;
  /** Object of the action, e.g. "Home Page". */
  target: string;
  time: ReactNode;
}

export interface AppActivityFeedProps {
  title?: string;
  items: ActivityItem[];
  emptyText?: ReactNode;
}

/**
 * Organism: list of recent activities inside a card.
 */
export const AppActivityFeed = ({
  title = "Recent Activity",
  items,
  emptyText = "No activity yet.",
}: AppActivityFeedProps) => {
  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Body>
        {items.length === 0 ? (
          <BaseText color="fg.muted">{emptyText}</BaseText>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <BaseText display="block" fontWeight="medium">
                    {item.user}
                  </BaseText>
                  <BaseText display="block" fontSize="sm" color="fg.muted">
                    {item.action} {item.target}
                  </BaseText>
                </div>
                <BaseText flex="none" fontSize="sm" color="fg.muted" ms={4}>
                  {item.time}
                </BaseText>
              </div>
            ))}
          </div>
        )}
      </Card.Body>
    </Card.Root>
  );
};

export default AppActivityFeed;
