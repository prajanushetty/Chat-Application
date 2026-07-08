
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { assets } from "../../assets/index";
import { auth, db } from "../../config/firebase";
import { AppContext } from "../../context/AppContext";
import upload from "../../lib/upload";
import "./profileUpdate.css";

export const ProfileUpdate = () => {
  const [image, setImage] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [prevImage, setPrevImage] = useState("");
  const [uid, setUid] = useState("");
  const [loading, setLoading] = useState(true);

  const {setUserData} = useContext(AppContext);

  const navigate = useNavigate();

  useEffect(()=>{
    // Load user data - user should already be authenticated when reaching this page
    const loadUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          setUid(user.uid);
          const docRef= doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setName(data.name || "");
            setBio(data.bio || "");
            setPrevImage(data.avatar || "");
          }
        } else {
          navigate('/')
        }
      } catch (error) {
        console.error("Error loading user data:", error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate])

  const updateProfile = async (e) => {
    e.preventDefault();
    if(!name || !bio) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      let imageUrl = prevImage;
      
      // Upload new image if selected
      if(image) {
        imageUrl = await upload(image);
        setPrevImage(imageUrl);
      }

      // Update user document
      await updateDoc(doc(db, "users", uid), {
        name: name,
        bio: bio,
        avatar: imageUrl
      });

      const snap= await getDoc(doc(db, "users", uid));
      setUserData(snap.data());

      toast.success("Profile updated successfully");
      navigate('/chat');
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.message,"Failed to update profile");
    }
  }

  if(loading) {
    return <div className="profile-update">Loading...</div>;
  }

  return (
    <div className="profile-update">
      <div className="profile-container">
        <form onSubmit={updateProfile}>
          <h3> Profile Details</h3>
          <label className="avatar">
            <input onChange={(e)=>setImage(e.target.files[0])} type='file' id='avatar'/>
              <img src={image ? URL.createObjectURL(image) : assets.avatar_icon} alt=""/>
              Upload profile Image
          </label>
          <input type="text" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name" required/>
          <textarea value={bio} onChange={(e)=>setBio(e.target.value)} placeholder="Write about yourself"/>
          <button type="submit">Save</button>
        </form> 
        <img className='profile-pic' src={image ? URL.createObjectURL(image) : prevImage ? prevImage : assets.avatar_icon} alt=""/>
      </div>
    </div>
  )
}