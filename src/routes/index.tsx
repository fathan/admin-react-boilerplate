import { createBrowserRouter } from "react-router-dom";

import { publicRoutes } from "./public";
import { privateRoutes } from "./private";
import ErrorPage from "@/components/layouts/ErrorPage";
import PageNotFound from "@/components/layouts/PageNotFound";
import RootLayout from "@/components/layouts/RootLayout";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      publicRoutes,
      privateRoutes,
      {
        path: "*",
        element: <PageNotFound />
      }
    ]
  }
]);
