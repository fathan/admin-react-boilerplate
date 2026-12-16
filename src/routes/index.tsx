import { createBrowserRouter } from "react-router-dom";

import { publicRoutes } from "./public";
import { privateRoutes } from "./private";
import ErrorPage from "@/components/layouts/ErrorPage";
import PageNotFound from "@/components/layouts/PageNotFound";

export const router = createBrowserRouter([
  {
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
