// import { Routes, Route, Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthContext";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
// import MeetingDetail from "./pages/MeetingDetail";

// function RequireAuth({ children }) {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   return children;
// }

// function App() {
//   return (
//     <Routes>
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route
//         path="/"
//         element={
//           <RequireAuth>
//             <Dashboard />
//           </RequireAuth>
//         }
//       />
//       <Route
//         path="/meetings/:id"
//         element={
//           <RequireAuth>
//             <MeetingDetail />
//           </RequireAuth>
//         }
//       />
//     </Routes>
//   );
// }

// export default App;






// import { Routes, Route, Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthContext";
// import Landing from "./pages/Landing";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
// import MeetingDetail from "./pages/MeetingDetail";

// function RequireAuth({ children }) {
//   const { user } = useAuth();
//   if (!user) return <Navigate to="/login" replace />;
//   return children;
// }

// function App() {
//   return (
//     <Routes>
//       <Route path="/" element={<Landing />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route
//         path="/dashboard"
//         element={
//           <RequireAuth>
//             <Dashboard />
//           </RequireAuth>
//         }
//       />
//       <Route
//         path="/meetings/:id"
//         element={
//           <RequireAuth>
//             <MeetingDetail />
//           </RequireAuth>
//         }
//       />
//     </Routes>
//   );
// }

// export default App;









import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import MeetingDetail from "./pages/MeetingDetail";


function RequireAuth({ children }) {
  const { user, authChecked } = useAuth();
  if (!authChecked) return null; // brief moment while we check localStorage
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/meetings/:id"
        element={
          <RequireAuth>
            <MeetingDetail />
          </RequireAuth>
        }
      />
    </Routes>
  );
}

export default App;