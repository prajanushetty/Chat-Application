import { initializeApp } from "firebase/app";
import { browserLocalPersistence, createUserWithEmailAndPassword, getAuth, setPersistence, signInWithEmailAndPassword } from "firebase/auth";
import { arrayUnion, doc, getDoc, getFirestore, setDoc, updateDoc } from "firebase/firestore";
import { getMessaging } from "firebase/messaging";
import { toast } from "react-toastify";

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/learn-more#config-object

const firebaseConfig = {
  apiKey: "AIzaSyC-YG2VwVZRoYDB0_NR4AOitqGZ3GhyEBw",
  authDomain: "chat-app-45439.firebaseapp.com",
  projectId: "chat-app-45439",
  storageBucket: "chat-app-45439.firebasestorage.app",
  messagingSenderId: "51240257772",
  appId: "1:51240257772:web:384f7f5340f86c0344fdc9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging and get a reference to the service
const auth = getAuth(app);

// Set auth persistence to local storage to keep user logged in after refresh
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error("Error setting auth persistence:", error);
});

const db = getFirestore(app);

//when user creates new account, 2 collections are created: users and chats
const signup= async(username, email, password)=> {
    try{
        const res = await createUserWithEmailAndPassword(auth, email, password);
        const user= res.user;
        await setDoc(doc(db, "users", user.uid), {
            id: user.uid,
            username: username,
            email: email,
            avatar: "",
            bio: "",
            createdAt: Date.now()
        })
        await setDoc(doc(db, "chats", user.uid), {
            id: user.uid,
            chatData: []
        })
        return user;
    }
    catch(error){
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
};

const login=async(email,password)=>{
    try{
    const user= await signInWithEmailAndPassword(auth,email,password);
    const userData = await getDoc(doc(db, "users", user.user.uid));
    return userData.data();
    }
    catch(error){
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
}

const logout = async () => {
    try{
        await auth.signOut();
    }
    catch(error){
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
}

const sendMessage = async (currentUserId, selectedUserId, messageText) => {
    try {
        // Create message object
        const message = {
            id: Date.now(),
            senderId: currentUserId,
            text: messageText,
            timestamp: new Date().toISOString()
        };

        // Get current user's chat document
        const chatRef = doc(db, "chats", currentUserId);
        const chatSnap = await getDoc(chatRef);
        
        if (chatSnap.exists()) {
            const chatData = chatSnap.data().chatData || [];
            
            // Find if chat with selected user exists
            const existingChatIndex = chatData.findIndex(chat => chat.uid === selectedUserId);
            
            if (existingChatIndex !== -1) {
                
                // Update existing chat
                const updatedChatData = [...chatData];
                updatedChatData[existingChatIndex] = {
                    ...updatedChatData[existingChatIndex],
                    lastMessage: messageText,
                    updatedAt: Date.now(),
                    messages: [...(updatedChatData[existingChatIndex].messages || []), message]
                };
                
                await updateDoc(chatRef, {
                    chatData: updatedChatData
                });
            } else {
                // Create new chat entry
                await updateDoc(chatRef, {
                    chatData: arrayUnion({
                        uid: selectedUserId,
                        lastMessage: messageText,
                        updatedAt: Date.now(),
                        messages: [message]
                    })
                });
            }
        } else {
            // Create chat document if it doesn't exist
            await setDoc(chatRef, {
                id: currentUserId,
                chatData: [{
                    uid: selectedUserId,
                    lastMessage: messageText,
                    updatedAt: Date.now(),
                    messages: [message]
                }]
            });
        }

        // Also add to the other user's chat document
        const otherUserChatRef = doc(db, "chats", selectedUserId);
        const otherUserChatSnap = await getDoc(otherUserChatRef);
        
        if (otherUserChatSnap.exists()) {
            const otherChatData = otherUserChatSnap.data().chatData || [];
            const existingChatIndex = otherChatData.findIndex(chat => chat.uid === currentUserId);
            
            if (existingChatIndex !== -1) {
                const updatedChatData = [...otherChatData];
                updatedChatData[existingChatIndex] = {
                    ...updatedChatData[existingChatIndex],
                    lastMessage: messageText,
                    updatedAt: Date.now(),
                    messages: [...(updatedChatData[existingChatIndex].messages || []), message]
                };
                
                await updateDoc(otherUserChatRef, {
                    chatData: updatedChatData
                });
            } else {
                await updateDoc(otherUserChatRef, {
                    chatData: arrayUnion({
                        uid: currentUserId,
                        lastMessage: messageText,
                        updatedAt: Date.now(),
                        messages: [message]
                    })
                });
            }
        } else {
            await setDoc(otherUserChatRef, {
                id: selectedUserId,
                chatData: [{
                    uid: currentUserId,
                    lastMessage: messageText,
                    updatedAt: Date.now(),
                    messages: [message]
                }]
            });
        }

        return message;
    } catch (error) {
        console.error("Error sending message:", error);
        toast.error("Failed to send message");
        throw error;
    }
}

const messaging = getMessaging(app);

export { app, auth, db, login, logout, messaging, sendMessage, signup };

