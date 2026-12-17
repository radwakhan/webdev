import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import ListItem from "./pages/ListItem";
import ItemDetails from "./pages/ItemDetails";
import MyRequests from "./pages/MyRequests";
import IncomingRequests from "./pages/IncomingRequests";
import MyListings from "./pages/MyListings";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Public routes */}

        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />

        <Route path="/verify-otp" element={<VerifyOtp />} />

        <Route path="/login" element={<Login />} />

        {/* Protected routes */}

        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/marketplace"
            element={<Marketplace />}
          />

          <Route
            path="/list-item"
            element={<ListItem />}
          />

          <Route
            path="/items/:id"
            element={<ItemDetails />}
          />

          <Route
            path="/my-requests"
            element={<MyRequests />}
          />

          <Route
            path="/my-listings"
            element={<MyListings />}
          />

          <Route
            path="/incoming-requests"
            element={<IncomingRequests />}
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );

}

export default App;