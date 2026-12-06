import { Navigate, Outlet, useLocation } from 'react-router-dom';

// Guards every page of the app. Signed out? Go to the login screen, and remember
// where the user was headed so they land there after signing in.
function RequireAuth({ user }) {
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default RequireAuth;
