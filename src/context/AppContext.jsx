import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../config/firebase";
import { AppContext } from "./AppContext";

export const AppContextProvider = ({children}) => {
    const [userData, setUserData] = useState(null);
    const [chatData, setChatData] = useState(null);
    const [currentUid, setCurrentUid] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null); //chat user

    const loadUserData= async(uid)=>{
        // Prevent loading the same user data multiple times
        if(currentUid === uid && userData){
            return;
        }

        try{
            const userRef= doc(db, "users", uid);
            const userSnap= await getDoc(userRef);
            const userData= userSnap.data();
            setUserData(userData);
            setCurrentUid(uid);
            
            await updateDoc(userRef,{
                lastSeen: Date.now()
            });
        }catch(error){
            console.error("Error loading user data:", error.message);
        }
    }

    // Manage lastSeen interval with useEffect
    useEffect(() => {
        let intervalId = null;
        
        if(currentUid){
            intervalId = setInterval(async()=>{
                try{
                    const userRef = doc(db, "users", currentUid);
                    await updateDoc(userRef,{
                        lastSeen: Date.now()
                    });
                }catch(error){
                    console.error("Error updating lastSeen:", error.message);
                }
            }, 60000);
        }

        // Cleanup interval on unmount or when currentUid changes
        return () => {
            if(intervalId){
                clearInterval(intervalId);
            }
        };
    }, [currentUid]);

    //chats
    useEffect(() => {
        if(userData){
            //firebase reads the particular user chat
            const chatRef= doc(db, "chats", userData.id);
            
            //onSnapshot() is a real-time listener in Firestore.
            const unsubscribe = onSnapshot(chatRef, async(snapshot) => {
                const chatItems = snapshot.data().chatData;
                
                const tempData = [];
                for(const item of chatItems){
                    //other person user id
                    const userRef= doc(db, "users", item.uid);
                    //user documents are fetched sequentially
                    const userSnap= await getDoc(userRef);
                    if(userSnap.exists()){
                        tempData.push({
                            ...item,
                            userInfo: userSnap.data()
                        });
                    }
                }
                setChatData(tempData.sort((a,b) => b.updatedAt - a.updatedAt));
            });
            
            // Return cleanup function to unsubscribe
            //React calls this when:
            //the component unmounts
            //userData changes
            return () => {
                unsubscribe();
            };
        }
    }, [userData, selectedUser]);

//passing all the data to context
    const value={
        userData,
        setUserData,
        chatData,
        setChatData,
        loadUserData,
        selectedUser,
        setSelectedUser,
    }
    
    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}