import { useState, useEffect } from 'react'
import './login.css'
import axios from 'axios';

function Login() {
    const [form, setForm] = useState("userForm");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const activeBtnStyle = {
        borderTop: "2px solid green",
        borderLeft: "2px solid green",
        borderRight: "2px solid green",
        borderRadius: "15px 15px 0 0"
    }

    const deactiveBtnStyle = {
        borderTop: "2px solid rgba(0, 128, 0, 0.2)",
        borderRight: "2px solid rgba(0, 128, 0, 0.2)",
        borderLeft: "2px solid rgba(0, 128, 0, 0.2)",
        borderBottom: "2px solid green",
        borderRadius: "15px 15px 0 0",
    }

    function userBtnStyle() {
        return form == "userForm" ? activeBtnStyle : deactiveBtnStyle;
    }

    function adminBtnStyle() {
        return form == "userForm" ? deactiveBtnStyle : activeBtnStyle;
    }

    function showForm(formId, btnId) {
        document.getElementById(form).style.display = "none";
        // document.getElementById(btnId).style = {deactiveBtnStyle};
        document.getElementById(formId).style.display = "flex";
        setForm(formId);
    }

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!email, !password) {
            alert("All fields are required!");
            return;
        }
        await axios.post("http://localhost:4000/login", { email, password })
            .then(res => console.log(res.data))
            .catch(err => console.log(err));
    }
    return (
        <div className='main-container'>
            <div className='nav-container'>
                <div className='nav-btn user-btn' id='userBtn' style={userBtnStyle()} onClick={() => showForm("userForm", "userBtn")}>User</div>
                <div className='nav-btn admin-btn' id='adminBtn' style={adminBtnStyle()} onClick={() => showForm("adminForm")}>Admin</div>
            </div>
            <div className='form-container'>
                <form action="" className='form user-form' id='userForm'>
                    <div className='radio-btns'>
                        <input className='radio' type="radio" name="mobile" value={"mobile"} id="mobile" />
                        <p className='radio-label'>Mobile</p>
                        <input className='radio' type="radio" name="email" value={"email"} id="email" />
                        <p className='radio-label'>Email</p>
                        <input className='radio' type="radio" name="username" value={"username"} id="username" />
                        <p className='radio-label'>Username</p>
                    </div>
                    <input className='input' type="email" name="" id="userUsername" placeholder='Enter your email' onChange={(e) => setEmail(e.target.value)} />
                    <input className='input' type="password" name="" id="userPassword" placeholder='Enter your password' onChange={(e) => setPassword(e.target.value)} />
                    <button className='login-btn' onClick={handlePostRequest}>Login</button>
                </form>
                <form action="" className='form admin-form' id='adminForm'>
                    <input className='input' type="email" name="" id="adminUsername" placeholder='Enter your email' />
                    <input className='input' type="password" name="" id="adminPassword" placeholder='Enter your password' />
                    <button className='login-btn' onClick={handlePostRequest}>Login</button>
                </form>
            </div>
        </div>
    )
}

export default Login;
