import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import user_icon from "../../assets/user_icon.png";
import { logout } from "../../config/firebase";
import { AppContext } from "../../context/AppContext";
import "./RightSidebar.css";

const RightSidebar = () => {
  const { userData } = useContext(AppContext);
  const navigate = useNavigate();

  if (!userData) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="right-sidebar">
      <div className="right-sidebar-profile">
        <div className="profile-image-container">
          <img
            src={userData.avatar || user_icon}
            alt=""
            className="profile-image"
          />
          <div className="online-indicator"></div>
        </div>
        <h3>{userData.name}</h3>
        <p className="profile-bio">{userData.bio || "Hey there! I'm using Chat App"}</p>
        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">Active</span>
            <span className="stat-label">Status</span>
          </div>
        </div>
      </div>

      <div className="right-sidebar-section">
        <div className="section-header">
          <h3>Shared Media</h3>
          <button className="see-all-btn">See All</button>
        </div>
        <div className="media-grid">
          <div className="media-item">
            <div className="media-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          </div>
          <div className="media-item">
            <div className="media-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          </div>
          <div className="media-item">
            <div className="media-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          </div>
          <div className="media-item">
            <div className="media-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="right-sidebar-section">
        <div className="section-header">
          <h3>Settings</h3>
        </div>
        <div className="settings-list">
          <button className="settings-item" onClick={() => navigate("/profile")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span>Edit Profile</span>
          </button>
          <button className="settings-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span>Notifications</span>
          </button>
          <button className="settings-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Privacy</span>
          </button>
        </div>
      </div>

      <button className="logout-btn" onClick={handleLogout}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        <span>Logout</span>
      </button>
    </div>
  );
};

export default RightSidebar;