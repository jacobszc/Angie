import { useState, useEffect,  } from "react"
import "./styles/CartComp.css"
import {EmbeddedCheckoutProvider, EmbeddedCheckout} from '@stripe/react-stripe-js';
import CheckoutPage from "./CheckoutPage";
import EmbeddedCheckoutComp from "./EmbeddedCheckoutComp";
import {loadStripe} from '@stripe/stripe-js';


const stripePromise = loadStripe("pk_test_51Tq0KLIzoQjAE2P1MjdVZGTQeIAmreDfONebl1B8GIEHeWnv3ZjUXOFsVl9LykZqWf4RxBMrsem92jFmYSD6m7lD00qe70z0yV") 
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function CartComp({setIsInCart, setCart, cart, setCartQuantity, cartQuantity}) {

    const [isInCheckoutSession, setIsInCheckoutSession] = useState(false)
    const [clientSecret, setClientSecret] = useState("")
    const [subTotal, setSubtotal] = useState(0)
    const [sessionId, setSessionId] = useState("")
    
    function handleCheckout() {


        if(cart.length == 0) {
            console.log("cant checkout if cart id empty!")
            return
        }

        const body = {
            cart: cart
         }

        fetch(`${BACKEND_URL}/create-checkout-session`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body:JSON.stringify(body)
            
        }).then(resp => {
           
            if(!resp.ok) {
                throw new Error(resp.status)
            }

             return resp.json()
            
        }).then(data => {
            //  console.log("stripe returned data --->" , data)
            data.client_secret
            setClientSecret(data.client_secret)
            setSessionId(data.session_id)
            setIsInCheckoutSession(true)

            
        }).catch(err => {
            console.log(err)
        })
    }

    function handleExitCheckout() {

        setIsInCheckoutSession(false)


    }


     async function handleCheckoutComplete() {
         const response = await fetch(
        `${BACKEND_URL}/${sessionId}`
    );

    const data = await response.json();

    if (data.payment_status === "paid") {

      // payment was succesful so its time to clear out the cart. whenever cart is updted, update cart is called automaticly
        
      setCart([])
      setCartQuantity(0)
      setIsInCheckoutSession(false)
      setIsInCart(false)

        
        }
 ///// need to add some logic for if its not succesful
    
     
    }
    
   
    const handleRemoveItem = (itemToDelete) => {
    
        const newCart = cart.filter((item) =>  item.id !== itemToDelete.id)
        const finish = newCart.length
        setCartQuantity(finish)
        setCart(newCart)
}


   
    
    useEffect(() => {
         const initval = 0
         const newSubtotal = cart.reduce((sum, item) => {
        return sum + item.price;
    }, initval);

    setSubtotal(newSubtotal);

   },[cart])


/////////////////////////////////////////////////////////////////////////////////////////


return (
    <div className="overlay">

        <div className="cart-container">

            {isInCheckoutSession ? (

              <>

              <button className = "exit-button" onClick={() => {handleExitCheckout()}}>x</button>

                <EmbeddedCheckoutProvider
                    stripe={stripePromise}
                    options={{ clientSecret,
                        onComplete: handleCheckoutComplete
                     }}
                >
                    <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
</>
            ) : (

                <>
                    <h1 className="cart-title">Shopping Cart</h1>

                    <div className="checkout-summary-container">
                        <div className="checkout-summary-text-container">
                            <h1 className="summary-title">Summary</h1>
                            <h5>Subtotal ${subTotal}.00</h5>
                            <h5>Items ({cart.length})</h5>

                            <h4 className="balance">
                                Balance ${subTotal}.00
                            </h4>
                        </div>

                        <button
                            className="checkout-button"
                            type="submit"
                            onClick={handleCheckout}
                        >
                            checkout
                        </button>
                    </div>

                    <button
                        className="exit-button"
                        onClick={() => setIsInCart(false)}
                    >
                        X
                    </button>

                    {cart.map((item, index) => (

                        <div className="item" key={index}>

                            <div className="thumbnail-container">
                                <img
                                    src={item.img_url}
                                    className="thumbnail"
                                    alt="img not found"
                                />
                            </div>

                            <div className="item-description-container">

                                <div className="price">
                                    <p><b>${item.price}.00</b></p>
                                </div>

                                <div className="avalible-payment-types">
                                    <p>Venmo</p>
                                    <p>Cash</p>
                                    <p>Stripe(Card Only)</p>
                                </div>

                                <div className="name">
                                    <p><b>Name:</b> {item.name}</p>
                                </div>

                                <div
                                    className="x"
                                    
                                    onClick={() => handleRemoveItem(item)}
                                > 
                                    <img
                                        className="remove-image"
                                        src="src/assets/garbage-can.png"
                                        alt="X"
                                    />
                                </div>

                            </div>

                        </div>

                    ))}
                </>

            )}

        </div> {/* cart-container end */}

    </div> // overlay end
);
   



    






    
}

export default CartComp