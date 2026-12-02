import Razorpay from 'razorpay';
import { env, isRazorpayConfigured } from './env.js';

let razorpayInstance = null;

export const getRazorpayClient = () => {
  if (!isRazorpayConfigured()) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
  }
  return razorpayInstance;
};

export const isRazorpayTestKey = () => env.razorpay.keyId.startsWith('rzp_test_');

