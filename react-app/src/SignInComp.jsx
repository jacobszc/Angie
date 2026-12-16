import "./styles/SignInComp.css"
import { useState } from "react";
import ForgotPasswordComp from "./ForgotPasswordComp";


function SignInComp({setIsAdmin, setSigningIn, setUser, setIsSignedIn, cart,  setCart, setCartQuantity, setIsStripeApproved}) {
      
     const [forgotPassword, setForgotPassword] = useState(false)
     const SITEKEY = "0x4AAAAAAGOFCFHG4txRAJDb";
     const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
     const NO_TURNSTILE = "Turnstile-none"
     function handleForgotpassword() {
      
        setForgotPassword(true)

     }

     function handleSubmit(event) {

        event.preventDefault();
        const form = event.target;
        const username = form.username.value;
        const password = form.password.value;
         console.log(form);
        const token = form.elements["cf-turnstile-response"]?.value ?? NO_TURNSTILE;
        console.log(token);
        const sitekey = SITEKEY;
        const formData = new FormData()
        formData.append("username", username)
        formData.append("password", password)
        formData.append("sitekey", sitekey)
        if(token){formData.append("token", token)}
       


        const SignIn = async () => {

            
        
        try{
          const resp = await fetch(`${BACKEND_URL}/SignIn` , {
            method: "POST",
            body: formData
          })

           

          const data = await resp.json()

          if(Object.hasOwn(data, 'status')) {

          if(data.status === 'error'){

            throw new Error(`cloudflare ${data.message} ${data.errors}`)
          }
        }
          
           
          document.cookie = `username=${data.username}`
          document.cookie = `cart=${data.cart_string}`
          document.cookie = `stripe_approved=${data.stripe_approved}`
          document.cookie = `role=${data.role}`
 
          if(!resp.ok) {
            throw new Error("error caught: ",resp.status)
          }



          

          

          if(data.role === "admin") {
            
            
            setUser(username)
            console.log("succesful log in! username set to: ", username)
            setIsAdmin(true)
            setIsSignedIn(true)
            setSigningIn(false)
            
           
          }
          else{
            setUser(username)
            setIsSignedIn(true)
            setCart(data.cart) //////////////////////////// <------
            console.log("stripe arroved ===> ", data.stripe_approved )
            setIsStripeApproved(data.stripe_approved)
            setCartQuantity(data.cart.length)
            console.log("succesful log in! username set to: ", username)
            setSigningIn(false)
            
        }
           
          console.log("cookies = ", document.cookie)
        }

        catch(err) {
          console.log(err)
        }


    }

    SignIn()
    
    
    }

    function handleClick() {
        setSigningIn(false)
    }



    return (

        
         
         

        <div className="overlay"> {/* container for sign in box */}

          <script
	        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
	        async
	        defer
            ></script>
                {forgotPassword ? <ForgotPasswordComp/> :
                
                
                <div
                className="bg-white p-4 rounded shadow"
                style={{ width: "70%", maxWidth: "400px" }}> 
                    <button className = "close-button" onClick ={handleClick}>x</button>
                    
                    <h2 className="text-center mb-4">Sign In</h2>
                    <form onSubmit={handleSubmit} >
                        <div className="mb-3">
                        <label className="form-label">
                            Username
                        </label>

                        <input
                            name = "username"
                            type="text"
                            className="form-control"
                            placeholder="Enter username"
                        />
                        </div>

                        <div className="mb-4">
                        <label className="form-label">
                            Password
                        </label>

                        <input
                            name = "password"
                            type="password"
                            className="form-control"
                            placeholder="Enter password"
                        />
                         </div>

                   
                        <div className="d-grid mb-3">
                        <button
                            type="submit"
                            className="btn btn-primary"
                        >
                            Sign In
                        </button>

                        <div name = "cfturnstile" className="cf-turnstile" data-sitekey= {SITEKEY} data-action="subscribe"></div>
                        </div>

                    </form>

               
                    <div className="text-center">

                    <div className="mb-2">
                        <a href="#" onClick={handleForgotpassword}>
                            Forgot Password?
                        </a>
                    </div>

                    <div>
                        Don't have an account?{" "}
                        <a href="#">
                            Sign Up
                        </a>
                    </div>

                    

                </div> {/*end of bottom most container div */}

                
                

            </div> 
            
           
                }
       
   </div>

        
   
    )
}

export default SignInComp