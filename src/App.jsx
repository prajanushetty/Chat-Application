import { onAuthStateChanged } from "firebase/auth";
import { useContext, useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import { auth } from "./config/firebase";
import { AppContext } from "./context/AppContext.js";
import Chat from "./pages/Chat/chat";
import Login from "./pages/Login/login";
import { ProfileUpdate } from "./pages/ProfileUpdate/ProfileUpdate";

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {loadUserData, userData} = useContext(AppContext);
  const isSignupRef = useRef(false);

  useEffect(() => {
    // Initialize any global settings here
    const unsubscribe = onAuthStateChanged(auth, async (user)=>{
      if(user){
        await loadUserData(user.uid);
      }
      else{
        navigate("/");
      }
    });
    
    return () => unsubscribe();
  }, [navigate, loadUserData]);

  // Handle navigation based on auth state and user data
  useEffect(() => {
    if(userData){
      if(location.pathname === '/chat' || location.pathname === '/profile'){
        return;
      }
      
      if(isSignupRef.current){
        navigate("/profile");
        setTimeout(() => {
          isSignupRef.current = false;
        }, 0);
      } else if(userData.name){
        navigate("/chat");
      } else {
        // Existing login without complete profile goes to profile
        navigate("/profile");
      }
    }
  }, [userData, navigate, location.pathname]);

  // Expose function to set signup flag globally
  useEffect(() => {
    window.handleSignup = () => {
      isSignupRef.current = true;
    };
    return () => {
      delete window.handleSignup;
    };
  }, []);

  return (
    <>
    <ToastContainer />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfileUpdate /></ProtectedRoute>} />
      </Routes>
    </>
  )
}

export default App