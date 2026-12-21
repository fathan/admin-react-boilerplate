import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { TreeView, createTreeCollection } from "@chakra-ui/react"
import { LuFile, LuFolder } from "react-icons/lu"

import { usePageTitle } from "@/hooks/shared/usePageTitle";

type MenuItem = {
  label: string;
  path: string;
  children?: MenuItem[];
};

interface Node {
  id: string
  name: string
  children?: Node[]
}

const menus: MenuItem[] = [
  {
    label: "i18n",
    path: "i18n",
  },
  {
    label: "Button",
    path: "button",
    children: [
      {
        label: "Basic",
        path: "button/basic",
      },
      {
        label: "Action Button",
        path: "button/action-button",
      },
      {
        label: "Close Button",
        path: "button/close-button",
      },
      {
        label: "Icon Button",
        path: "button/icon-button",
      },
      {
        label: "Button Group",
        path: "button/button-group",
      },
      {
        label: "Floating Button",
        path: "button/floating-button",
      },
    ],
  },
  {
    label: "Integration API",
    path: "integration-api",
    children: [
      {
        label: "Overview",
        path: "integration-api/overview",
      },
      {
        label: "List",
        path: "integration-api/list",
      },
      {
        label: "Detail",
        path: "integration-api/detail",
      },
      {
        label: "Create",
        path: "integration-api/create",
      },
      {
        label: "Update",
        path: "integration-api/update",
      },
      {
        label: "Delete",
        path: "integration-api/delete",
      },
      {
        label: "Send Json Data",
        path: "integration-api/send-json-data",
      },
      {
        label: "Send Form Data",
        path: "integration-api/send-form-data",
      },
      {
        label: "Error Handling",
        path: "integration-api/error-handling",
      },
      {
        label: "Cache & Query Keys",
        path: "integration-api/cache",
      },
      {
        label: "Resource Baru",
        path: "integration-api/new-resource",
      },
    ],
  },
  {
    label: "Forms",
    path: "form",
    children: [
      {
        label: "Basic",
        path: "form/basic",
      },
      {
        label: "Validation",
        path: "form/validation",
      },
      {
        label: "Editor",
        path: "form/editor",
      },
      {
        label: "Complex",
        path: "form/complex",
      },
      {
        label: "Select2",
        path: "form/select2",
      },
      {
        label: "DatePicker",
        path: "form/datepicker",
      },
      {
        label: "Unsaved Changes",
        path: "form/unsaved-changes",
      },
    ],
  },
  {
    label: "State Management",
    path: "state-management",
    children: [
      {
        label: "Basic",
        path: "state-management/basic",
      },
      {
        label: "Persistant",
        path: "state-management/persistant",
      },
    ],
  },
  {
    label: "Messages",
    path: "messages",
    children: [
      {
        label: "Alert",
        path: "messages/alert",
      },
      {
        label: "Toasts",
        path: "messages/toasts",
      },
    ],
  },
  {
    label: "Tables",
    path: "table",
    children: [
      {
        label: "Basic",
        path: "table/basic",
      },
      {
        label: "Datatable",
        path: "table/datatable",
        children: [
          {
            label: "Client Side",
            path: "table/datatable/client-side",
          },
          {
            label: "Server Side",
            path: "table/datatable/server-side",
          },
          {
            label: "Col Mixin",
            path: "table/datatable/col-mixin",
          },
          {
            label: "Filter",
            path: "table/datatable/filter",
          },
          {
            label: "Bulk Action",
            path: "table/datatable/bulk-action",
          }
        ],
      },
    ],
  },
  {
    label: "Misc",
    path: "misc",
    children: [
      {
        label: "Avatar",
        path: "misc/avatar",
      },
      {
        label: "Badge",
        path: "misc/badge",
      },
      {
        label: "Chip",
        path: "misc/chip",
      },
      {
        label: "Clipboard",
        path: "misc/clipboard",
      },
      {
        label: "Empty Data",
        path: "misc/empty-data",
      },
      {
        label: "Link",
        path: "misc/link",
      },
      {
        label: "Tag",
        path: "misc/tag",
      },
      {
        label: "Tooltip",
        path: "misc/tooltip",
      },
      {
        label: "Kbd",
        path: "misc/kbd",
      },
      {
        label: "Slider",
        path: "misc/slider",
      },
      {
        label: "Segmented Control",
        path: "misc/segmented-control",
      },
      {
        label: "Avatar Group",
        path: "misc/avatar-group",
      },
      {
        label: "Time Picker",
        path: "misc/time-picker",
      },
      {
        label: "Color Picker",
        path: "misc/color-picker",
      },
      {
        label: "Timeline",
        path: "misc/timeline",
      },
      {
        label: "Clock",
        path: "misc/clock",
      },
      {
        label: "Relative Time",
        path: "misc/relative-time",
      },
      {
        label: "Countdown",
        path: "misc/countdown",
      },
      {
        label: "Permission Gate",
        path: "misc/permission-gate",
      },
      {
        label: "Number Format",
        path: "misc/number-format",
      },
      {
        label: "NIK Input",
        path: "misc/nik-input",
      },
      {
        label: "NPWP Input",
        path: "misc/npwp-input",
      },
      {
        label: "Rupiah Input",
        path: "misc/rupiah-input",
      },
      {
        label: "Input Group",
        path: "misc/input-group",
      },
      {
        label: "Phone Input",
        path: "misc/phone-input",
      },
      {
        label: "Password Strength Input",
        path: "misc/password-strength-input",
      },
      {
        label: "OTP Input",
        path: "misc/otp-input",
      },
      {
        label: "Text Truncate",
        path: "misc/text-truncate",
      },
      {
        label: "QR Code",
        path: "misc/qr-code",
      },
      {
        label: "Progress Bar",
        path: "misc/progress-bar",
      },
      {
        label: "Images",
        path: "misc/images",
      },
      {
        label: "Label",
        path: "misc/label",
      },
      {
        label: "Skeleton",
        path: "misc/skeleton",
      },
      {
        label: "Loader Spiner",
        path: "misc/loader-spiner",
      }
    ],
  },
  {
    label: "Panel",
    path: "panel",
    children: [
      {
        label: "Accordion",
        path: "panel/accordion",
      },
      {
        label: "Card",
        path: "panel/card",
      },
      {
        label: "Divider",
        path: "panel/divider",
      },
      {
        label: "Tabs",
        path: "panel/tabs",
      },
      {
        label: "Stat Card",
        path: "panel/stat-card",
      },
      {
        label: "Quick Action",
        path: "panel/quick-action",
      },
      {
        label: "Activity Feed",
        path: "panel/activity-feed",
      },
      {
        label: "Page Header",
        path: "panel/page-header",
      },
      {
        label: "Sidebar",
        path: "panel/sidebar",
      },
      {
        label: "Navbar",
        path: "panel/navbar",
      },
      {
        label: "Command Palette",
        path: "panel/command-palette",
      },
      {
        label: "Notification Center",
        path: "panel/notification-center",
      },
      {
        label: "Chart",
        path: "panel/chart",
      },
      {
        label: "Calendar",
        path: "panel/calendar",
      },
      {
        label: "Org Chart",
        path: "panel/org-chart",
      },
      {
        label: "Attendance Card",
        path: "panel/attendance-card",
      },
    ],
  },
  {
    label: "Other",
    path: "other",
    children: [
      {
        label: "Dialog",
        path: "other/dialog",
      },
      {
        label: "Dropdown Menu",
        path: "other/dropdown-menu",
      },
      {
        label: "Popover",
        path: "other/popover",
      },
      {
        label: "Stepper",
        path: "other/stepper",
      },
      {
        label: "Menu",
        path: "other/menu",
      },
      {
        label: "Hover Card",
        path: "other/hover-card",
      },
      {
        label: "Search Field",
        path: "other/search-field",
      },
      {
        label: "Drawer",
        path: "other/drawer",
      },
      {
        label: "PDF Preview",
        path: "other/pdf-preview",
      },
      {
        label: "Image Gallery",
        path: "other/image-gallery",
      },
      {
        label: "Import Excel",
        path: "other/import-excel",
      },
      {
        label: "Carousel",
        path: "other/carousel",
      },
      {
        label: "Marquee",
        path: "other/marquee",
      },
      {
        label: "Tree",
        path: "other/tree",
      },
      {
        label: "Tour",
        path: "other/tour",
      },
      {
        label: "Idle Timeout",
        path: "other/idle-timeout",
      }
    ]
  },
];

export default function Documentation() {
  usePageTitle("Documentation");

  const navigate = useNavigate()
  const location = useLocation()

  const convertToNode = (items: MenuItem[]): Node[] => {
    return items.map((item) => ({
      id: item.path,
      name: item.label,
      children: item.children ? convertToNode(item.children) : undefined,
    }))
  }

  const menuCollection = createTreeCollection<Node>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    rootNode: {
      id: "root",
      name: "Documentation",
      children: convertToNode(menus),
    },
  })

  const getAllExpandableIds = (items: MenuItem[]): string[] => {
    let ids: string[] = []

    for (const item of items) {
      if (item.children) {
        ids.push(item.path)
        ids = ids.concat(getAllExpandableIds(item.children))
      }
    }

    return ids
  }

  const expandedIds = getAllExpandableIds(menus)

  return (
    <div className="flex flex-col lg:flex-row items-start gap-6">
      <aside className="w-full max-h-80 overflow-y-auto border-b pb-4 lg:w-1/4 lg:min-w-60 lg:max-h-none lg:h-[calc(100vh-7rem)] lg:sticky lg:top-20 lg:shrink-0 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
        <TreeView.Root
          collection={menuCollection}
          defaultExpandedValue={expandedIds}
        >
          <TreeView.Tree>
            <TreeView.Node<Node>
              indentGuide={<TreeView.BranchIndentGuide />}
              render={({ node }) =>
                node.children ? (
                  <TreeView.BranchControl>
                    <LuFolder />
                    <TreeView.BranchText className="text-red-500 font-bold">
                      {node.name}
                    </TreeView.BranchText>
                  </TreeView.BranchControl>
                ) : (
                  <TreeView.Item
                    cursor="pointer"
                    onClick={() => navigate(node.id)}
                    bg={
                      location.pathname.endsWith(`/${node.id}`)
                        ? "blue.50"
                        : "transparent"
                    }
                  >
                    <LuFile />
                    <TreeView.ItemText
                      fontWeight={
                        location.pathname.endsWith(`/${node.id}`)
                          ? "semibold"
                          : "normal"
                      }
                      color={
                        location.pathname.endsWith(`/${node.id}`)
                          ? "blue.600"
                          : "gray.600"
                      }
                    >
                      {node.name}
                    </TreeView.ItemText>
                  </TreeView.Item>
                )
              }
            />
          </TreeView.Tree>
        </TreeView.Root>
      </aside>

      <main className="w-full min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}