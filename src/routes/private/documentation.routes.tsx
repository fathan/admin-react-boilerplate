import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const documentationRoutes = {
  path: "documentations",
  lazy: lazyPage(() => import("@/pages/cms/Documentation")),
  children: [
    { index: true,
      loader: () => redirect("button")
    },
    {
      path: "design-system",
      children: [
        { index: true,
          loader: () => redirect("colors")
        },
        {
          path: "colors",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Colors"))
        },
        {
          path: "typography",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Typography"))
        },
        {
          path: "tokens",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/DesignTokens"))
        },
        {
          path: "accessibility",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Accessibility"))
        },
        {
          path: "component-guidelines",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/ComponentGuidelines"))
        },
        {
          path: "patterns",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Patterns"))
        },
        {
          path: "iconography",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Iconography"))
        },
        {
          path: "theming",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Theming"))
        },
        {
          path: "content",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/Content"))
        },
        {
          path: "data-visualization",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/DesignSystem/DataVisualization"))
        },
      ]
    },
    {
      path: "module-generator",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/ModuleGenerator"))
    },
    {
      path: "module-generator/builder",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/ModuleGenerator/Builder"))
    },
    {
      path: "permissions",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Permissions"))
    },
    {
      path: 'i18n',
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/I18n"))
    },
    {
      path: "auth-pages",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/AuthPages"))
    },
    {
      path: "email-template",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/EmailTemplate"))
    },
    {
      path: "button",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button")),
      children: [
        { index: true,
          loader: () => redirect("basic")
        },
        {
          path: "basic",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/Basic"))
        },
        {
          path: "action-button",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/ActionButton"))
        },
        {
          path: "close-button",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/CloseButton"))
        },
        {
          path: "icon-button",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/IconButton"))
        },
        {
          path: "button-group",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/ButtonGroup"))
        },
        {
          path: "floating-button",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Button/components/FloatingButton"))
        }
      ]
    },
    {
      path: "integration-api",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi")),
      children: [
        { index: true,
          loader: () => redirect("overview")
        },
        {
          path: "overview",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Overview"))
        },
        {
          path: "list",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/List"))
        },
        {
          path: "detail",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Detail"))
        },
        {
          path: "create",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Create"))
        },
        {
          path: "update",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Update"))
        },
        {
          path: "delete",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Delete"))
        },
        {
          path: "send-json-data",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/SendJsonData"))
        },
        {
          path: "send-form-data",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/SendFormData"))
        },
        {
          path: "error-handling",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/ErrorHandling"))
        },
        {
          path: "cache",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/Cache"))
        },
        {
          path: "new-resource",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/IntegrationApi/NewResource"))
        }
      ]
    },
    {
      path: "form",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form")),
      children: [
        { index: true,
          loader: () => redirect("basic")
        },
        {
          path: "basic",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormBasic"))
        },
        {
          path: "layouts",
          children: [
            { index: true,
              loader: () => redirect("vertical")
            },
            {
              path: "vertical",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormLayouts/components/VerticalForm"))
            },
            {
              path: "horizontal",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormLayouts/components/HorizontalForm"))
            },
            {
              path: "sticky",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormLayouts/components/StickyForm"))
            }
          ]
        },
        {
          path: "input-types",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes")),
          children: [
            { index: true,
              loader: () => redirect("text")
            },
            {
              path: "text",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/TextInput"))
            },
            {
              path: "email",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/EmailInput"))
            },
            {
              path: "url",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/UrlInput"))
            },
            {
              path: "tel",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/TelInput"))
            },
            {
              path: "search",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/SearchInput"))
            },
            {
              path: "password",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/PasswordInput"))
            },
            {
              path: "number",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/NumberInput"))
            },
            {
              path: "range",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/RangeInput"))
            },
            {
              path: "date",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/DateInput"))
            },
            {
              path: "datetime",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/DatetimeInput"))
            },
            {
              path: "month",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/MonthInput"))
            },
            {
              path: "week",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/WeekInput"))
            },
            {
              path: "time",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/TimeInput"))
            },
            {
              path: "color",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/ColorInput"))
            },
            {
              path: "file",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/FileInput"))
            },
            {
              path: "textarea",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/TextareaInput"))
            },
            {
              path: "checkbox",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/CheckboxInput"))
            },
            {
              path: "switch",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/SwitchInput"))
            },
            {
              path: "radio",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/RadioInput"))
            },
            {
              path: "select",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/SelectInput"))
            },
            {
              path: "rating",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/RatingInput"))
            },
            {
              path: "color-picker",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/ColorPicker"))
            },
            {
              path: "input-group",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/InputGroup"))
            },
            {
              path: "nik-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/NikInput"))
            },
            {
              path: "npwp-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/NpwpInput"))
            },
            {
              path: "otp-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/OtpInput"))
            },
            {
              path: "password-strength-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/PasswordStrengthInput"))
            },
            {
              path: "phone-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/PhoneInput"))
            },
            {
              path: "rupiah-input",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/RupiahInput"))
            },
            {
              path: "segmented-control",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/SegmentedControl"))
            },
            {
              path: "signature-pad",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/SignaturePad"))
            },
            {
              path: "slider",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/Slider"))
            },
            {
              path: "time-picker",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/InputTypes/components/TimePicker"))
            }
          ]
        },
        {
          path: "html5-input",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/Html5Input"))
        },
        {
          path: "validation",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormValidation"))
        },
        {
          path: "editor",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/Editor"))
        },
        {
          path: "complex",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/FormComplex"))
        },
        {
          path: "select2",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/Select2"))
        },
        {
          path: "datepicker",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/DatePicker"))
        },
        {
          path: "region-select",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/RegionSelect"))
        },
        {
          path: "unsaved-changes",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Form/components/UnsavedChanges"))
        }
      ]
    },
    {
      path: "icons",
      children: [
        { index: true,
          loader: () => redirect("lucide")
        },
        {
          path: "lucide",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Icons/components/Lucide"))
        },
        {
          path: "font-awesome",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Icons/components/FontAwesome"))
        },
        {
          path: "phosphor",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Icons/components/Phosphor"))
        },
        {
          path: "tabler",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Icons/components/Tabler"))
        }
      ]
    },
    {
      path: "leaflet-maps",
      children: [
        { index: true,
          loader: () => redirect("basic")
        },
        {
          path: "basic",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/BasicMap"))
        },
        {
          path: "marker-circle-polygon",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/MarkerCirclePolygon"))
        },
        {
          path: "draggable-marker",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/DraggableMarker"))
        },
        {
          path: "user-location",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/UserLocation"))
        },
        {
          path: "custom-icons",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/CustomIcons"))
        },
        {
          path: "geojson",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/GeoJson"))
        },
        {
          path: "layer-control",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/LeafletMap/components/LayerControl"))
        }
      ]
    },
    {
      path: "state-management",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/StateManagement")),
      children: [
        { index: true,
          loader: () => redirect("basic")
        },
        {
          path: "basic",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/StateManagement/components/Basic"))
        },
        {
          path: "persistant",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/StateManagement/components/Persistant"))
        }
      ]
    },
    {
      path: "messages",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Messages")),
      children: [
        { index: true,
          loader: () => redirect("alert")
        },
        {
          path: "alert",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Messages/components/Alert"))
        },
        {
          path: "toasts",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Messages/components/Toasts"))
        }
      ]
    },
    {
      path: "table",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table")),
      children: [
        { index: true,
          loader: () => redirect("basic")
        },
        {
          path: "basic",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Basic"))
        },
        {
          path: "datatable",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable")),
          children: [
            { index: true,
              loader: () => redirect("client-side")
            },
            {
              path: "client-side",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable/components/ClientSide"))
            },
            {
              path: "server-side",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable/components/ServerSide"))
            },
            {
              path: "col-mixin",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable/components/ColMixin"))
            },
            {
              path: "filter",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable/components/Filter"))
            },
            {
              path: "bulk-action",
              lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Table/components/Datatable/components/BulkAction"))
            }
          ]
        }
      ]
    },
    {
      path: "misc",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc")),
      children: [
        { index: true,
          loader: () => redirect("avatar")
        },
        {
          path: "avatar",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Avatar"))
        },
        {
          path: "badge",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Badge"))
        },
        {
          path: "chip",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Chip"))
        },
        {
          path: "code-snippet",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/CodeSnippet"))
        },
        {
          path: "clipboard",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Clipboard"))
        },
        {
          path: "empty-data",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/EmptyData"))
        },
        {
          path: "link",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Link"))
        },
        {
          path: "progress-bar",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/ProgressBar"))
        },
        {
          path: "tag",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Tag"))
        },
        {
          path: "tooltip",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Tooltip"))
        },
        {
          path: "kbd",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Kbd"))
        },
        {
          path: "avatar-group",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/AvatarGroup"))
        },
        {
          path: "timeline",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Timeline"))
        },
        {
          path: "clock",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Clock"))
        },
        {
          path: "relative-time",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/RelativeTime"))
        },
        {
          path: "countdown",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Countdown"))
        },
        {
          path: "permission-gate",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/PermissionGate"))
        },
        {
          path: "number-format",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/NumberFormat"))
        },
        {
          path: "text-truncate",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/TextTruncate"))
        },
        {
          path: "qr-code",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/QrCode"))
        },
        {
          path: "images",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Images"))
        },
        {
          path: "label",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Label"))
        },
        {
          path: "skeleton",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/Skeleton"))
        },
        {
          path: "loading-page",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/LoadingPage"))
        },
        {
          path: "loader-spiner",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Misc/components/LoaderSpiner"))
        }
      ]
    },
    {
      path: "panel",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel")),
      children: [
        { index: true,
          loader: () => redirect("accordion")
        },
        {
          path: "accordion",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Accordion"))
        },
        {
          path: "card",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Card"))
        },
        {
          path: "divider",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Divider"))
        },
        {
          path: "tabs",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Tabs"))
        },
        {
          path: "stat-card",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/StatCard"))
        },
        {
          path: "quick-action",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/QuickAction"))
        },
        {
          path: "activity-feed",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/ActivityFeed"))
        },
        {
          path: "page-header",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/PageHeader"))
        },
        {
          path: "sidebar",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Sidebar"))
        },
        {
          path: "navbar",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Navbar"))
        },
        {
          path: "command-palette",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/CommandPalette"))
        },
        {
          path: "notification-center",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/NotificationCenter"))
        },
        {
          path: "chart",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Chart"))
        },
        {
          path: "calendar",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/Calendar"))
        },
        {
          path: "chat-bubble",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/ChatBubble"))
        },
        {
          path: "chat-list",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/ChatList"))
        },
        {
          path: "indonesia-map",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/IndonesiaMap"))
        },
        {
          path: "comment-thread",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/CommentThread"))
        },
        {
          path: "approval-flow",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/ApprovalFlow"))
        },
        {
          path: "diff-viewer",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/DiffViewer"))
        },
        {
          path: "org-chart",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/OrgChart"))
        },
        {
          path: "attendance-card",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Panel/components/AttendanceCard"))
        }
      ]
    },
    {
      path: "other",
      lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other")),
      children: [
        { index: true,
          loader: () => redirect("modal")
        },
        {
          path: "dialog",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Dialog"))
        },
        {
          path: "dropdown-menu",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/DropdownMenu"))
        },
        {
          path: "popover",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Popover"))
        },
        {
          path: "print-document",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/PrintDocument"))
        },
        {
          path: "stepper",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Stepper"))
        },
        {
          path: "menu",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Menu"))
        },
        {
          path: "hover-3d-card",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Hover3DCard"))
        },
        {
          path: "hover-card",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/HoverCard"))
        },
        {
          path: "search-field",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/SearchField"))
        },
        {
          path: "drawer",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Drawer"))
        },
        {
          path: "pdf-preview",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/PdfPreview"))
        },
        {
          path: "image-cropper",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/ImageCropper"))
        },
        {
          path: "transfer-list",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/TransferList"))
        },
        {
          path: "image-gallery",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/ImageGallery"))
        },
        {
          path: "import-excel",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/ImportExcel"))
        },
        {
          path: "carousel",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Carousel"))
        },
        {
          path: "marquee",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Marquee"))
        },
        {
          path: "tree",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Tree"))
        },
        {
          path: "tour",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/Tour"))
        },
        {
          path: "idle-timeout",
          lazy: lazyPage(() => import("@/pages/cms/Documentation/components/Other/components/IdleTimeout"))
        }
      ]
    }
  ]
}