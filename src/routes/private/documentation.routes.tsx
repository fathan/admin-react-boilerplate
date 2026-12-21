import { Navigate } from "react-router-dom";

import Documentation from "@/pages/cms/Documentation";

import DocI18n from "@/pages/cms/Documentation/components/I18n";

import DocButton from "@/pages/cms/Documentation/components/Button";
import DocButtonActionButton from "@/pages/cms/Documentation/components/Button/components/ActionButton";
import DocButtonBasic from "@/pages/cms/Documentation/components/Button/components/Basic";
import DocButtonCloseButton from "@/pages/cms/Documentation/components/Button/components/CloseButton";
import DocButtonIconButton from "@/pages/cms/Documentation/components/Button/components/IconButton";
import DocButtonGroup from "@/pages/cms/Documentation/components/Button/components/ButtonGroup";
import DocButtonFloating from "@/pages/cms/Documentation/components/Button/components/FloatingButton";

import DocForm from "@/pages/cms/Documentation/components/Form";
import DocFormBasic from "@/pages/cms/Documentation/components/Form/components/FormBasic";
import DocFormValidation from "@/pages/cms/Documentation/components/Form/components/FormValidation";
import DocFormEditor from "@/pages/cms/Documentation/components/Form/components/Editor";
import DocFormComplex from "@/pages/cms/Documentation/components/Form/components/FormComplex";
import DocFormSelect2 from "@/pages/cms/Documentation/components/Form/components/Select2";
import DocFormDatePicker from "@/pages/cms/Documentation/components/Form/components/DatePicker";
import DocFormUnsavedChanges from "@/pages/cms/Documentation/components/Form/components/UnsavedChanges";

import DocMiscAvatar from "@/pages/cms/Documentation/components/Misc/components/Avatar";
import DocMiscBadge from "@/pages/cms/Documentation/components/Misc/components/Badge";
import DocMisc from "@/pages/cms/Documentation/components/Misc";
import DocMiscChip from "@/pages/cms/Documentation/components/Misc/components/Chip";
import DocMiscEmptyData from "@/pages/cms/Documentation/components/Misc/components/EmptyData";
import DocMiscLink from "@/pages/cms/Documentation/components/Misc/components/Link";
import DocMiscProgressBar from "@/pages/cms/Documentation/components/Misc/components/ProgressBar";
import DocMiscTag from "@/pages/cms/Documentation/components/Misc/components/Tag";
import DocMiscTooltip from "@/pages/cms/Documentation/components/Misc/components/Tooltip";
import DocMiscKbd from "@/pages/cms/Documentation/components/Misc/components/Kbd";
import DocMiscSlider from "@/pages/cms/Documentation/components/Misc/components/Slider";
import DocMiscSegmentedControl from "@/pages/cms/Documentation/components/Misc/components/SegmentedControl";
import DocMiscAvatarGroup from "@/pages/cms/Documentation/components/Misc/components/AvatarGroup";
import DocMiscTimePicker from "@/pages/cms/Documentation/components/Misc/components/TimePicker";
import DocMiscColorPicker from "@/pages/cms/Documentation/components/Misc/components/ColorPicker";
import DocMiscTimeline from "@/pages/cms/Documentation/components/Misc/components/Timeline";
import DocMiscClock from "@/pages/cms/Documentation/components/Misc/components/Clock";
import DocMiscRelativeTime from "@/pages/cms/Documentation/components/Misc/components/RelativeTime";
import DocMiscCountdown from "@/pages/cms/Documentation/components/Misc/components/Countdown";
import DocMiscPermissionGate from "@/pages/cms/Documentation/components/Misc/components/PermissionGate";
import DocMiscNumberFormat from "@/pages/cms/Documentation/components/Misc/components/NumberFormat";
import DocMiscNikInput from "@/pages/cms/Documentation/components/Misc/components/NikInput";
import DocMiscNpwpInput from "@/pages/cms/Documentation/components/Misc/components/NpwpInput";
import DocMiscRupiahInput from "@/pages/cms/Documentation/components/Misc/components/RupiahInput";
import DocMiscInputGroup from "@/pages/cms/Documentation/components/Misc/components/InputGroup";
import DocMiscPhoneInput from "@/pages/cms/Documentation/components/Misc/components/PhoneInput";
import DocMiscPasswordStrengthInput from "@/pages/cms/Documentation/components/Misc/components/PasswordStrengthInput";
import DocMiscOtpInput from "@/pages/cms/Documentation/components/Misc/components/OtpInput";
import DocMiscTextTruncate from "@/pages/cms/Documentation/components/Misc/components/TextTruncate";
import DocMiscQrCode from "@/pages/cms/Documentation/components/Misc/components/QrCode";
import DocMiscClipboard from "@/pages/cms/Documentation/components/Misc/components/Clipboard";
import DocMiscImages from "@/pages/cms/Documentation/components/Misc/components/Images";
import DocMiscLabel from "@/pages/cms/Documentation/components/Misc/components/Label";
import DocMiscSkeleton from "@/pages/cms/Documentation/components/Misc/components/Skeleton";
import DocMiscLoaderSpiner from "@/pages/cms/Documentation/components/Misc/components/LoaderSpiner";

import DocPanel from "@/pages/cms/Documentation/components/Panel";
import DocPanelAccordion from "@/pages/cms/Documentation/components/Panel/components/Accordion";
import DocPanelCard from "@/pages/cms/Documentation/components/Panel/components/Card";
import DocPanelDivider from "@/pages/cms/Documentation/components/Panel/components/Divider";
import DocPanelTabs from "@/pages/cms/Documentation/components/Panel/components/Tabs";
import DocPanelStatCard from "@/pages/cms/Documentation/components/Panel/components/StatCard";
import DocPanelQuickAction from "@/pages/cms/Documentation/components/Panel/components/QuickAction";
import DocPanelActivityFeed from "@/pages/cms/Documentation/components/Panel/components/ActivityFeed";
import DocPanelPageHeader from "@/pages/cms/Documentation/components/Panel/components/PageHeader";
import DocPanelSidebar from "@/pages/cms/Documentation/components/Panel/components/Sidebar";
import DocPanelNavbar from "@/pages/cms/Documentation/components/Panel/components/Navbar";
import DocPanelCommandPalette from "@/pages/cms/Documentation/components/Panel/components/CommandPalette";
import DocPanelNotificationCenter from "@/pages/cms/Documentation/components/Panel/components/NotificationCenter";
import DocPanelChart from "@/pages/cms/Documentation/components/Panel/components/Chart";
import DocPanelCalendar from "@/pages/cms/Documentation/components/Panel/components/Calendar";
import DocPanelOrgChart from "@/pages/cms/Documentation/components/Panel/components/OrgChart";
import DocPanelAttendanceCard from "@/pages/cms/Documentation/components/Panel/components/AttendanceCard";

import DocMessages from "@/pages/cms/Documentation/components/Messages";
import DocMessagesAlert from "@/pages/cms/Documentation/components/Messages/components/Alert";
import DocMessagesToasts from "@/pages/cms/Documentation/components/Messages/components/Toasts";

import DocTable from "@/pages/cms/Documentation/components/Table";
import DocTableBasic from "@/pages/cms/Documentation/components/Table/components/Basic";
import DocTableDatatable from "@/pages/cms/Documentation/components/Table/components/Datatable";

import DocTableDatatableClientSide from "@/pages/cms/Documentation/components/Table/components/Datatable/components/ClientSide";
import DocTableDatatableServerSide from "@/pages/cms/Documentation/components/Table/components/Datatable/components/ServerSide";
import DocTableDatatableColMixin from "@/pages/cms/Documentation/components/Table/components/Datatable/components/ColMixin";
import DocTableDatatableFilter from "@/pages/cms/Documentation/components/Table/components/Datatable/components/Filter";
import DocTableDatatableBulkAction from "@/pages/cms/Documentation/components/Table/components/Datatable/components/BulkAction";

import DocOther from "@/pages/cms/Documentation/components/Other";
import DocOtherDialog from "@/pages/cms/Documentation/components/Other/components/Dialog";
import DocOtherDropdownMenu from "@/pages/cms/Documentation/components/Other/components/DropdownMenu";
import DocOtherPopover from "@/pages/cms/Documentation/components/Other/components/Popover";
import DocOtherStepper from "@/pages/cms/Documentation/components/Other/components/Stepper";
import DocOtherMenu from "@/pages/cms/Documentation/components/Other/components/Menu";
import DocOtherHoverCard from "@/pages/cms/Documentation/components/Other/components/HoverCard";
import DocOtherSearchField from "@/pages/cms/Documentation/components/Other/components/SearchField";
import DocOtherDrawer from "@/pages/cms/Documentation/components/Other/components/Drawer";
import DocOtherPdfPreview from "@/pages/cms/Documentation/components/Other/components/PdfPreview";
import DocOtherImageGallery from "@/pages/cms/Documentation/components/Other/components/ImageGallery";
import DocOtherImportExcel from "@/pages/cms/Documentation/components/Other/components/ImportExcel";
import DocOtherCarousel from "@/pages/cms/Documentation/components/Other/components/Carousel";
import DocOtherMarquee from "@/pages/cms/Documentation/components/Other/components/Marquee";
import DocOtherTree from "@/pages/cms/Documentation/components/Other/components/Tree";
import DocOtherTour from "@/pages/cms/Documentation/components/Other/components/Tour";
import DocOtherIdleTimeout from "@/pages/cms/Documentation/components/Other/components/IdleTimeout";

import DocIntegrationApi from "@/pages/cms/Documentation/components/IntegrationApi";
import DocIntegrationApiOverview from "@/pages/cms/Documentation/components/IntegrationApi/Overview";
import DocIntegrationApiList from "@/pages/cms/Documentation/components/IntegrationApi/List";
import DocIntegrationApiDetail from "@/pages/cms/Documentation/components/IntegrationApi/Detail";
import DocIntegrationApiCreate from "@/pages/cms/Documentation/components/IntegrationApi/Create";
import DocIntegrationApiUpdate from "@/pages/cms/Documentation/components/IntegrationApi/Update";
import DocIntegrationApiDelete from "@/pages/cms/Documentation/components/IntegrationApi/Delete";
import DocIntegrationApiSendJsonData from "@/pages/cms/Documentation/components/IntegrationApi/SendJsonData";
import DocIntegrationApiSendFormData from "@/pages/cms/Documentation/components/IntegrationApi/SendFormData";
import DocIntegrationApiErrorHandling from "@/pages/cms/Documentation/components/IntegrationApi/ErrorHandling";
import DocIntegrationApiCache from "@/pages/cms/Documentation/components/IntegrationApi/Cache";
import DocIntegrationApiNewResource from "@/pages/cms/Documentation/components/IntegrationApi/NewResource";
import DocStateManagement from "@/pages/cms/Documentation/components/StateManagement";
import DocStateManagementBasic from "@/pages/cms/Documentation/components/StateManagement/components/Basic";
import DocStateManagementPersistant from "@/pages/cms/Documentation/components/StateManagement/components/Persistant";

export const documentationRoutes = {
  path: "documentations",
  element: <Documentation />,
  children: [
    { index: true,
      element: <Navigate to="button" replace />
    },
    {
      path: 'i18n',
      element: <DocI18n />
    },
    {
      path: "button",
      element: <DocButton />,
      children: [
        { index: true,
          element: <Navigate to="basic" replace />
        },
        {
          path: "basic",
          element: <DocButtonBasic />
        },
        {
          path: "action-button",
          element: <DocButtonActionButton />
        },
        {
          path: "close-button",
          element: <DocButtonCloseButton />
        },
        {
          path: "icon-button",
          element: <DocButtonIconButton />
        },
        {
          path: "button-group",
          element: <DocButtonGroup />
        },
        {
          path: "floating-button",
          element: <DocButtonFloating />
        }
      ]
    },
    {
      path: "integration-api",
      element: <DocIntegrationApi />,
      children: [
        { index: true,
          element: <Navigate to="overview" replace />
        },
        {
          path: "overview",
          element: <DocIntegrationApiOverview />
        },
        {
          path: "list",
          element: <DocIntegrationApiList />
        },
        {
          path: "detail",
          element: <DocIntegrationApiDetail />
        },
        {
          path: "create",
          element: <DocIntegrationApiCreate />
        },
        {
          path: "update",
          element: <DocIntegrationApiUpdate />
        },
        {
          path: "delete",
          element: <DocIntegrationApiDelete />
        },
        {
          path: "send-json-data",
          element: <DocIntegrationApiSendJsonData />
        },
        {
          path: "send-form-data",
          element: <DocIntegrationApiSendFormData />
        },
        {
          path: "error-handling",
          element: <DocIntegrationApiErrorHandling />
        },
        {
          path: "cache",
          element: <DocIntegrationApiCache />
        },
        {
          path: "new-resource",
          element: <DocIntegrationApiNewResource />
        }
      ]
    },
    {
      path: "form",
      element: <DocForm />,
      children: [
        { index: true,
          element: <Navigate to="basic" replace />
        },
        {
          path: "basic",
          element: <DocFormBasic />
        },
        {
          path: "validation",
          element: <DocFormValidation />
        },
        {
          path: "editor",
          element: <DocFormEditor />
        },
        {
          path: "complex",
          element: <DocFormComplex />
        },
        {
          path: "select2",
          element: <DocFormSelect2 />
        },
        {
          path: "datepicker",
          element: <DocFormDatePicker />
        },
        {
          path: "unsaved-changes",
          element: <DocFormUnsavedChanges />
        }
      ]
    },
    {
      path: "state-management",
      element: <DocStateManagement />,
      children: [
        { index: true,
          element: <Navigate to="basic" replace />
        },
        {
          path: "basic",
          element: <DocStateManagementBasic />
        },
        {
          path: "persistant",
          element: <DocStateManagementPersistant />
        }
      ]
    },
    {
      path: "messages",
      element: <DocMessages />,
      children: [
        { index: true,
          element: <Navigate to="alert" replace />
        },
        {
          path: "alert",
          element: <DocMessagesAlert />
        },
        {
          path: "toasts",
          element: <DocMessagesToasts />
        }
      ]
    },
    {
      path: "table",
      element: <DocTable />,
      children: [
        { index: true,
          element: <Navigate to="basic" replace />
        },
        {
          path: "basic",
          element: <DocTableBasic />
        },
        {
          path: "datatable",
          element: <DocTableDatatable />,
          children: [
            { index: true,
              element: <Navigate to="client-side" replace />
            },
            {
              path: "client-side",
              element: <DocTableDatatableClientSide />
            },
            {
              path: "server-side",
              element: <DocTableDatatableServerSide />
            },
            {
              path: "col-mixin",
              element: <DocTableDatatableColMixin />
            },
            {
              path: "filter",
              element: <DocTableDatatableFilter />
            },
            {
              path: "bulk-action",
              element: <DocTableDatatableBulkAction />
            }
          ]
        }
      ]
    },
    {
      path: "misc",
      element: <DocMisc />,
      children: [
        { index: true,
          element: <Navigate to="avatar" replace />
        },
        {
          path: "avatar",
          element: <DocMiscAvatar />
        },
        {
          path: "badge",
          element: <DocMiscBadge />
        },
        {
          path: "chip",
          element: <DocMiscChip />
        },
        {
          path: "clipboard",
          element: <DocMiscClipboard />
        },
        {
          path: "empty-data",
          element: <DocMiscEmptyData />
        },
        {
          path: "link",
          element: <DocMiscLink />
        },
        {
          path: "progress-bar",
          element: <DocMiscProgressBar />
        },
        {
          path: "tag",
          element: <DocMiscTag />
        },
        {
          path: "tooltip",
          element: <DocMiscTooltip />
        },
        {
          path: "kbd",
          element: <DocMiscKbd />
        },
        {
          path: "slider",
          element: <DocMiscSlider />
        },
        {
          path: "segmented-control",
          element: <DocMiscSegmentedControl />
        },
        {
          path: "avatar-group",
          element: <DocMiscAvatarGroup />
        },
        {
          path: "time-picker",
          element: <DocMiscTimePicker />
        },
        {
          path: "color-picker",
          element: <DocMiscColorPicker />
        },
        {
          path: "timeline",
          element: <DocMiscTimeline />
        },
        {
          path: "clock",
          element: <DocMiscClock />
        },
        {
          path: "relative-time",
          element: <DocMiscRelativeTime />
        },
        {
          path: "countdown",
          element: <DocMiscCountdown />
        },
        {
          path: "permission-gate",
          element: <DocMiscPermissionGate />
        },
        {
          path: "number-format",
          element: <DocMiscNumberFormat />
        },
        {
          path: "nik-input",
          element: <DocMiscNikInput />
        },
        {
          path: "npwp-input",
          element: <DocMiscNpwpInput />
        },
        {
          path: "rupiah-input",
          element: <DocMiscRupiahInput />
        },
        {
          path: "input-group",
          element: <DocMiscInputGroup />
        },
        {
          path: "phone-input",
          element: <DocMiscPhoneInput />
        },
        {
          path: "password-strength-input",
          element: <DocMiscPasswordStrengthInput />
        },
        {
          path: "otp-input",
          element: <DocMiscOtpInput />
        },
        {
          path: "text-truncate",
          element: <DocMiscTextTruncate />
        },
        {
          path: "qr-code",
          element: <DocMiscQrCode />
        },
        {
          path: "images",
          element: <DocMiscImages />
        },
        {
          path: "label",
          element: <DocMiscLabel />
        },
        {
          path: "skeleton",
          element: <DocMiscSkeleton />
        },
        {
          path: "loader-spiner",
          element: <DocMiscLoaderSpiner />
        }
      ]
    },
    {
      path: "panel",
      element: <DocPanel />,
      children: [
        { index: true,
          element: <Navigate to="accordion" replace />
        },
        {
          path: "accordion",
          element: <DocPanelAccordion />
        },
        {
          path: "card",
          element: <DocPanelCard />
        },
        {
          path: "divider",
          element: <DocPanelDivider />
        },
        {
          path: "tabs",
          element: <DocPanelTabs />
        },
        {
          path: "stat-card",
          element: <DocPanelStatCard />
        },
        {
          path: "quick-action",
          element: <DocPanelQuickAction />
        },
        {
          path: "activity-feed",
          element: <DocPanelActivityFeed />
        },
        {
          path: "page-header",
          element: <DocPanelPageHeader />
        },
        {
          path: "sidebar",
          element: <DocPanelSidebar />
        },
        {
          path: "navbar",
          element: <DocPanelNavbar />
        },
        {
          path: "command-palette",
          element: <DocPanelCommandPalette />
        },
        {
          path: "notification-center",
          element: <DocPanelNotificationCenter />
        },
        {
          path: "chart",
          element: <DocPanelChart />
        },
        {
          path: "calendar",
          element: <DocPanelCalendar />
        },
        {
          path: "org-chart",
          element: <DocPanelOrgChart />
        },
        {
          path: "attendance-card",
          element: <DocPanelAttendanceCard />
        }
      ]
    },
    {
      path: "other",
      element: <DocOther />,
      children: [
        { index: true,
          element: <Navigate to="modal" replace />
        },
        {
          path: "dialog",
          element: <DocOtherDialog />
        },
        {
          path: "dropdown-menu",
          element: <DocOtherDropdownMenu />
        },
        {
          path: "popover",
          element: <DocOtherPopover />
        },
        {
          path: "stepper",
          element: <DocOtherStepper />
        },
        {
          path: "menu",
          element: <DocOtherMenu />
        },
        {
          path: "hover-card",
          element: <DocOtherHoverCard />
        },
        {
          path: "search-field",
          element: <DocOtherSearchField />
        },
        {
          path: "drawer",
          element: <DocOtherDrawer />
        },
        {
          path: "pdf-preview",
          element: <DocOtherPdfPreview />
        },
        {
          path: "image-gallery",
          element: <DocOtherImageGallery />
        },
        {
          path: "import-excel",
          element: <DocOtherImportExcel />
        },
        {
          path: "carousel",
          element: <DocOtherCarousel />
        },
        {
          path: "marquee",
          element: <DocOtherMarquee />
        },
        {
          path: "tree",
          element: <DocOtherTree />
        },
        {
          path: "tour",
          element: <DocOtherTour />
        },
        {
          path: "idle-timeout",
          element: <DocOtherIdleTimeout />
        }
      ]
    }
  ]
}