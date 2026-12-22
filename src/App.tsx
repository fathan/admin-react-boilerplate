import { RouterProvider } from "react-router-dom";
import PageLoader from "./components/layouts/PageLoader";
import { router } from "./routes";

function App() {
  return <RouterProvider router={router} fallbackElement={<PageLoader />} />;
}

export default App;