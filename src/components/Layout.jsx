import Sidebar from "./Sidebar";

const Layout = ({ children, role }) => {
  return (
    <div className="flex">
      <Sidebar role={role} />

      <div className="flex-1 p-6 bg-gray-100 min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default Layout;