import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header";

export default function App() {
  const location = useLocation();
  const showHeader = location.pathname !== '/auth';  

  return (
    <>
      {showHeader && <Header />}
      <Outlet />
    </>
  );
}