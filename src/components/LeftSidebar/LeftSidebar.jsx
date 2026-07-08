import { collection, getDocs } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../../assets";
import { db } from "../../config/firebase";
import { AppContext } from "../../context/AppContext";
import "./LeftSidebar.css";

const LeftSidebar = () => {
  const navigate = useNavigate();
  const { userData, setSelectedUser, chatData } = useContext(AppContext);
  const [search, setSearch] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  
  useEffect(()=> {
  const fetchUsers = async () => {
    try {
        const userRef = collection(db, 'users');
        const querySnapshot = await getDocs(userRef);
        const users = []
        querySnapshot.forEach((doc) => {
          if(doc.data().id !== userData?.id){
            users.push(doc.data());
          }
        });
        setAllUsers(users);
      }
    catch (error) {
      console.error("Error searching chats:", error);
    }
  };

  if(userData?.id){
    fetchUsers();
  }
  },[userData?.id]);

  const filteredUsers = allUsers.filter(user =>
    user?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="ls">
      <div className="ls-top">
        <div className="ls-nav">
          <div className="menu" onClick={() => setShowMenu(!showMenu)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
            {showMenu && (
              <div className="sub-menu">
                <p onClick={() => navigate('/profile')}>Edit Profile</p>
                <hr />
                <p onClick={() => navigate('/')}>Logout</p>
              </div>
            )}
          </div>
        </div>

        <div className="ls-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="ls-list">
        {filteredUsers.length === 0 ? (
          <div className="no-chats">
            <p>No users found</p>
          </div>
        ) : (
          filteredUsers.map((user, index) => {
            const userChat = chatData?.find(chat => chat.uid === user.id);
            return (
              <div 
                key={index}
                className="ls-item"
                onClick={() => setSelectedUser(user)}
              >
                <img 
                  src={user?.avatar || assets.avatar_icon}
                  alt=""
                  className="ls-item-avatar"
                />
                <div className="ls-item-info">
                  <div className="ls-item-header">
                    <h4>{user?.name || 'Unknown'}</h4>
                    {userChat?.updatedAt && (
                      <span className="ls-item-time">
                        {new Date(userChat.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    )}
                  </div>
                  <p className="ls-item-message">
                    {userChat?.lastMessage || 'No message'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  )
}

export default LeftSidebar