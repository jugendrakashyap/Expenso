import { useState, useEffect } from 'react'
import axios from 'axios';
import './signup.css'

function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState(0);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handlePostRequest = async (e) => {
        e.preventDefault();
        if (!name, !email, !mobile, !password) {
            alert("All fields are required!");
            return;
        } else if (password != confirmPassword) {
            alert("Password didn't match!");
            return;
        }
        await axios.post("http://localhost:4000/signup", {
            name, email, mobile, password
        })
            .then(async (res) => {
                console.log(res.data.message);
            })
            .catch(err => console.log(err))
    }
    return (
        <form action="" className='register-form' id='registerForm'>
            <h1 className='register-heading'>Register</h1>
            <input className='input' type="text" name='name' placeholder='Full name' onChange={(e) => setName(e.target.value)} />
            <input className='input' type="email" name="email" id="userUsername" placeholder='Enter your email' onChange={(e) => setEmail(e.target.value)} />
            <input className='input' type="number" name="mobile" id="mobile" placeholder='Mobile number' onChange={(e) => setMobile(e.target.value)} />
            <input className='input' type="password" name="createPassword" id="createPassword" placeholder='Create password' onChange={(e) => setPassword(e.target.value)} />
            <input className='input' type="password" name="confirmPassword" id="confirmPassword" placeholder='Confirm password' onChange={(e) => setConfirmPassword(e.target.value)} />
            <button className='register-btn' onClick={handlePostRequest}>Register</button>
        </form>
    )
}

export default Signup;
