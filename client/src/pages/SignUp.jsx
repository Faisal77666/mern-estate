import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OAuth from '../components/OAuth'

export default function SignUp() {
const [formData,setFormData]=useState('')
const[error,setError]=useState(null)
const [loading,setLoading]=useState(false)
const navigate=useNavigate()

  const handleForm=(e)=>{
   setFormData({...formData,
   [e.target.id]: e.target.value

   });
  }
   const handleSubmit = async (e) => {
  e.preventDefault();
  setError(null);

  try {
    setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.success === false) {
      setLoading(false);
      setError(data.message);
      
      return;
    }

    console.log("Response:", data);
    setLoading(false);
    setError(false)
    navigate('/sign-in')
  } catch (err) {
    console.error("Error in handleSubmit:", err);
    setError("Something went wrong. Please try again.");
    setLoading(false);
  }
};

console.log("Form Data:", formData);



   
   


  return (
    <div className='p-3 max-w-lg mx-auto'>
      <h1 className='text-3xl text-center font-semibold my-7'>Sign Up</h1>
      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <input type="text" placeholder='username' className='outline-none border border-slate-400 bg-white p-3 rounded-lg' id='username' onChange={handleForm}/>
        <input type="email" placeholder='email' className='outline-none border border-slate-400 bg-white p-3 rounded-lg ' id='email' onChange={handleForm}/>
        <input type="password" placeholder='password' className='outline-none border  border-slate-400 bg-white p-3 rounded-lg ' id='password' onChange={handleForm}/>
        <button disabled={loading} className='bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-80 cursor-pointer'>{loading ? "loading..." :"Sign up"}</button>
        <OAuth/>
      </form>
      <div className='flex gap-3 mt-5'>
        <p>Have an account?</p>
        <Link to={"/sign-in"}>
        <span className='text-blue-700'>Sign in</span>
        </Link>
      </div>
      {error && <p className='text-red-500 mt-5'>{error}</p>}
    </div>
  )
}
