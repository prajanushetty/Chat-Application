import { useState } from "react";
import { login, signup } from "../../config/firebase";
import "./login.css";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const Login = () => {
    const [currState, setCurrentState] = useState("Sign Up");
    const [userName, setUserName] =useState('');
    const [email, setEmail] =useState('');
    const [password, setPassword] =useState('');
    const navigate = useNavigate();
    const { userData } = useContext(AppContext);

    const handleSignup = async (e) => {
        e.preventDefault();
        if(currState==="Sign Up") {
            await signup(userName, email, password);
            navigate("/profile");
        } else {
            await login(email, password);
            if(userData?.avatar && userData?.name){
                navigate("/chat");
            } else {
                navigate("/profile");
            }
        }
    }

  return (
    <div className="login">
        <form onSubmit={handleSignup} className="login-form">
            <h1>{currState}</h1>
            {currState === "Sign Up" && <input type="text" placeholder="Name" value={userName} onChange={(e) => setUserName(e.target.value)} />}
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit">{currState === "Sign Up" ? "Create Account" : "Login"}</button>
            <div className="login-term">
                <input type="checkbox" />
                <label htmlFor="terms"> I agree to the terms and conditions</label>
            </div>
            <div className="login-forgot">
                {
                    currState === "Sign Up" ?
                    <span onClick={() => setCurrentState("Login")} className="login-forgot-link">Already have an account?</span> :
                    <span onClick={() => setCurrentState("Sign Up")} className="login-forgot-link">Don't have an account?</span>
                }
            </div>
        </form>
    </div>
  )
}

export default Login