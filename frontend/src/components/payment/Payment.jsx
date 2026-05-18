
import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import ApiService from '../../services/ApiService';
import { useError } from '../common/ErrorDisplay';


// Load Stripe with your publishable key
const stripeInstance = loadStripe('pk_test_51TUTNlBkucMalKjWdzDeJInjAe1DpnkbmU0j7YCldYTnQGHismyJ21rcsuzzPpSUd7uXZUecHDWeEiSfBDFGz53f00s1OXcNbX')


const PaymentForm = ({ amount, orderId, onSuccess }) => {

    const stripe = useStripe();
    const elements = useElements();

    const [loading, setLoading] = useState(false);
    const { ErrorDisplay, showError } = useError();

    const handleSubmit = async (event) => {

    event.preventDefault();

    if (!stripe || !elements) {
        return;
    }

    setLoading(true);

    try {

        // STEP 1: CREATE PAYMENT INTENT
        const body = {
            amount,
            orderId
        };

        const paymentInitilizeResponse =
            await ApiService.proceedForPayment(body);

        if (paymentInitilizeResponse.statusCode !== 200) {

            throw new Error(
                paymentInitilizeResponse.message ||
                'Failed to initialize payment'
            );
        }

        const clientSecret = paymentInitilizeResponse.data;

        // STEP 2: CONFIRM PAYMENT
        const { error: stripeError, paymentIntent } =
            await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement)
                }
            });

        // STRIPE ERROR
        if (stripeError) {

            // OPTIONAL FAILED UPDATE
            try {

                await ApiService.updateOrderPayment({
                    orderId,
                    amount,
                    transactionId: null,
                    success: false,
                    failureReason: stripeError.message
                });

            } catch (e) {
                console.log("Failed update API error:", e);
            }

            throw stripeError;
        }

        // PAYMENT SUCCESS
        if (paymentIntent.status === 'succeeded') {

            console.log("PAYMENT SUCCEEDED");

            // SHOW SUCCESS PAGE IMMEDIATELY
            onSuccess(paymentIntent);

            // BACKEND UPDATE IN BACKGROUND
            try {

                await ApiService.updateOrderPayment({
                    orderId,
                    amount,
                    transactionId: paymentIntent.id,
                    success: true
                });

                console.log("Backend updated successfully");

            } catch (backendError) {

                console.log(
                    "Backend update failed:",
                    backendError
                );

                // DO NOT THROW
            }

        } else {

            try {

                await ApiService.updateOrderPayment({
                    orderId,
                    amount,
                    transactionId: paymentIntent?.id,
                    success: false
                });

            } catch (err) {

                console.log(
                    "Failed payment update error:",
                    err
                );
            }

            showError("Payment failed");
        }

    } catch (error) {

        console.log("Payment Error:", error);

        showError(
            error?.message || "Payment failed"
        );

    } finally {

        setLoading(false);
    }
};

    return(
        <form onSubmit={handleSubmit} className="payment-form">

            <ErrorDisplay/>
            <div className="form-group">
                <CardElement/>
            </div>

            <button type="submit" disabled={!stripe || loading } className="pay-button">
                {loading ? 'Processing...' : `Pay $${amount}`}
            </button>
        </form>
    )

}



const Payment = ({ amount, orderId, onSuccess }) => {

    console.log("Amount to pay in usd: " + amount)

    return (
        <div className="payment-container">
            <h2>Complete Payment</h2>
            <Elements stripe={stripeInstance}>
                <PaymentForm amount={amount} orderId={orderId} onSuccess={onSuccess} />
            </Elements>
        </div>
    );
};

export default Payment;