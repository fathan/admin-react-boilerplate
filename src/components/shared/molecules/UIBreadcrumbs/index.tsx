import { Breadcrumb } from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";

const BREADCRUMB_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  users: "Users",
  settings: "Settings",
  profile: "Profile",
};

// Bagian dari route `detail/:id` dan `update/:id`, tidak punya halaman sendiri.
const SEGMENTS_WITHOUT_PAGE = ["detail", "update"];

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const formatSegment = (segment: string) => {
  if (UUID.test(segment)) return `${segment.slice(0, 8)}...`;
  return (
    BREADCRUMB_LABELS[segment] ||
    segment.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  );
};

const UIBreadcrumbs = ({ separator = "/" }) => {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter(Boolean);

  return (
    <Breadcrumb.Root>
      <Breadcrumb.List>
        {/* Home */}
        <Breadcrumb.Item>
          <Breadcrumb.Link asChild>
            <Link to="/">Home</Link>
          </Breadcrumb.Link>
        </Breadcrumb.Item>

        {pathnames.length > 0 && (
          <Breadcrumb.Separator>{separator}</Breadcrumb.Separator>
        )}

        {pathnames.map((segment, index) => {
          const isLast = index === pathnames.length - 1;
          const to = "/" + pathnames.slice(0, index + 1).join("/");

          return (
            <div key={to} style={{ display: "contents" }}>
              <Breadcrumb.Item>
                {isLast ? (
                  <Breadcrumb.CurrentLink>
                    {formatSegment(segment)}
                  </Breadcrumb.CurrentLink>
                ) : SEGMENTS_WITHOUT_PAGE.includes(segment) ? (
                  formatSegment(segment)
                ) : (
                  <Breadcrumb.Link asChild>
                    <Link to={to}>{formatSegment(segment)}</Link>
                  </Breadcrumb.Link>
                )}
              </Breadcrumb.Item>

              {!isLast && (
                <Breadcrumb.Separator>
                  {separator}
                </Breadcrumb.Separator>
              )}
            </div>
          );
        })}
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
};

export default UIBreadcrumbs;