import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Smartphone,
  Banknote,
  Lock,
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  Navigation,
  Copy,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import { CartItem, OrderInfo, User } from '../types';

const UPI_ID = 'bikrammondal840@okicici';
const WHATSAPP_NUMBER = '918910514967';

interface CheckoutProps {
  cart: CartItem[];
  subtotal: number;
  user: User | null;
  onBackToCart: () => void;
  onOrderComplete: (order: OrderInfo) => void;
}

export const Checkout: React.FC<CheckoutProps> = ({
  cart,
  subtotal,
  user,
  onBackToCart,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState(user?.name || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState(user?.whatsapp || '');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod'>('upi');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [screenshotSent, setScreenshotSent] = useState(false);
  const [error, setError] = useState('');

  // Stable order number per checkout session so QR + WhatsApp message match
  const orderNumber = useMemo(
    () => `DK${Math.floor(100000 + Math.random() * 900000)}`,
    []
  );

  const shipping = subtotal >= 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;

  // Dynamic UPI QR payload as per exact amount & order reference
  const upiUri = useMemo(() => {
    const note = `Dealykart Order #${orderNumber}`;
    return `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(
      'Dealykart'
    )}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
  }, [total, orderNumber]);

  const whatsappUrl = useMemo(() => {
    const itemsList = cart
      .map((item) => `• ${item.title} x${item.quantity} (₹${item.price * item.quantity})`)
      .join('\n');
    const msg =
      `Hi Dealykart! I have completed the UPI payment.\n\n` +
      `Order ID: #${orderNumber}\n` +
      `Amount Paid: ₹${total.toFixed(2)}\n` +
      `UPI ID: ${UPI_ID}\n\n` +
      `Customer: ${fullName || 'Guest'}\n` +
      `Phone: ${phone}\n` +
      `Address: ${address}, ${city} ${postalCode}\n\n` +
      `Items:\n${itemsList}\n\n` +
      `Please find my payment screenshot attached.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [cart, orderNumber, total, fullName, phone, address, city, postalCode]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !address.trim() || !city.trim() || !phone.trim()) {
      setError('Please fill in all required shipping details.');
      return;
    }
    setError('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'upi' && !screenshotSent) {
      setError(
        'Please send your payment screenshot on WhatsApp (+91 8910514967) and check the confirmation box below.'
      );
      return;
    }
    setError('');
    const now = new Date();
    const deliveryDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const order: OrderInfo = {
      orderNumber,
      items: cart,
      subtotal,
      shipping,
      total,
      shippingAddress: {
        fullName: fullName.trim(),
        address: address.trim(),
        city: city.trim(),
        phone: phone.trim(),
        postalCode: postalCode.trim() || '000000',
      },
      paymentMethod,
      createdAt: now.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      estimatedDelivery: deliveryDate.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    onOrderComplete(order);
  };

  const steps = [
    { num: 1, label: 'Shipping' },
    { num: 2, label: 'Payment' },
    { num: 3, label: 'Confirmation' },
  ];

  return (
    <div className="container mx-auto px-4 lg:px-6 py-6 sm:py-8 max-w-4xl min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <button
          onClick={() => (step === 2 ? setStep(1) : onBackToCart())}
          className="w-10 h-10 rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#1664F6] active:scale-95 transition-all"
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display">
          {step === 1 ? 'Checkout' : 'UPI QR Payment'}
        </h1>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-3.5 sm:p-4 mb-6 shadow-sm">
        {steps.map((s, idx) => {
          const isCompleted = step > s.num;
          const isActive = step === s.num;
          return (
            <React.Fragment key={s.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isCompleted || isActive
                      ? 'bg-[#1664F6] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check size={14} /> : s.num}
                </div>
                <span
                  className={`text-xs sm:text-sm font-semibold ${
                    isActive
                      ? 'text-slate-900 dark:text-white'
                      : isCompleted
                        ? 'text-[#1664F6]'
                        : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700 mx-2 sm:mx-3" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-7">
          {step === 1 ? (
            <form
              onSubmit={handleContinueToPayment}
              className="bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Shipping Address
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  Address *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House no., Street, Area"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kolkata, Mumbai, Delhi"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="700001"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3.5 rounded-full flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all active:scale-[0.98]"
              >
                Continue to Payment <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleConfirmOrder}
              className="bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
            >
              {/* Method Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-[#1664F6] bg-[#EBF2FF]/60 dark:bg-blue-900/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-[#1664F6] w-4 h-4"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        UPI QR Pay
                      </p>
                      <p className="text-[11px] text-slate-500">GPay, PhonePe, Paytm</p>
                    </div>
                  </div>
                  <Smartphone
                    size={18}
                    className={paymentMethod === 'upi' ? 'text-[#1664F6]' : 'text-slate-400'}
                  />
                </label>

                <label
                  className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-[#1664F6] bg-[#EBF2FF]/60 dark:bg-blue-900/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-[#1664F6] w-4 h-4"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Cash on Delivery
                      </p>
                      <p className="text-[11px] text-slate-500">Pay when delivered</p>
                    </div>
                  </div>
                  <Banknote
                    size={18}
                    className={paymentMethod === 'cod' ? 'text-[#1664F6]' : 'text-slate-400'}
                  />
                </label>
              </div>

              {paymentMethod === 'upi' && (
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-5 text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EBF2FF] dark:bg-blue-900/40 text-[#1664F6] dark:text-blue-400 text-xs font-bold">
                    Dynamic QR • Order #{orderNumber} • ₹{total.toLocaleString('en-IN')}
                  </div>

                  {/* Dynamic QR Code */}
                  <div className="bg-white p-4 rounded-2xl inline-block shadow-sm border border-slate-100">
                    <QRCodeSVG
                      value={upiUri}
                      size={190}
                      level="M"
                      includeMargin={false}
                      bgColor="#FFFFFF"
                      fgColor="#0F172A"
                    />
                  </div>

                  {/* UPI ID & Copy */}
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs sm:text-sm font-mono font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      {UPI_ID}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#1664F6]"
                    >
                      {copiedUpi ? (
                        <>
                          <Check size={13} className="text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Copy
                        </>
                      )}
                    </button>
                  </div>

                  {/* Direct UPI App Link (great for mobile/iOS) */}
                  <a
                    href={upiUri}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#1664F6] hover:underline"
                  >
                    Tap to open UPI App directly <ExternalLink size={13} />
                  </a>

                  {/* Step 2: Send Screenshot on WhatsApp */}
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-left space-y-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>After paying ₹{total.toLocaleString('en-IN')}:</strong> Send your
                      payment screenshot on WhatsApp to{' '}
                      <span className="font-bold text-slate-900 dark:text-white">
                        +91 8910514967
                      </span>{' '}
                      so we can verify and dispatch your order immediately.
                    </p>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setScreenshotSent(true)}
                      className="w-full py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
                    >
                      <MessageCircle size={18} />
                      Send Payment Screenshot on WhatsApp
                    </a>

                    <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={screenshotSent}
                        onChange={(e) => setScreenshotSent(e.target.checked)}
                        className="accent-[#1664F6] w-4 h-4 rounded"
                      />
                      <span>I have paid ₹{total.toLocaleString('en-IN')} and sent the screenshot on WhatsApp</span>
                    </label>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3.5 rounded-full shadow-md shadow-blue-600/20 transition-all active:scale-[0.98]"
              >
                {paymentMethod === 'upi'
                  ? `Confirm Payment • ₹${total.toLocaleString('en-IN')}`
                  : `Place COD Order • ₹${total.toLocaleString('en-IN')}`}
              </button>

              <p className="text-xs text-center text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                <Lock size={12} /> Your order & payment details are securely synced.
              </p>
            </form>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-5 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Order Summary
              </h3>
              <button
                type="button"
                onClick={onBackToCart}
                className="text-xs font-semibold text-[#1664F6] hover:underline"
              >
                Edit
              </button>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#F6F8FC] dark:bg-slate-800 p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Shipping</span>
                <span className="text-emerald-600 font-semibold">
                  {shipping === 0 ? 'Free' : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OrderSuccessProps {
  order: OrderInfo;
  onTrackOrder: () => void;
  onContinueShopping: () => void;
}

export const OrderSuccess: React.FC<OrderSuccessProps> = ({
  order,
  onTrackOrder,
  onContinueShopping,
}) => {
  return (
    <div className="container mx-auto px-4 py-12 max-w-lg min-h-[75vh] flex items-center justify-center">
      <div className="w-full bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-3xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-[#1664F6] text-white flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-600/30">
          <Check size={32} strokeWidth={3} />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display mb-2">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Thank you for your order. Your order number is{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            #{order.orderNumber}
          </span>
        </p>

        <div className="space-y-3">
          <button
            onClick={onTrackOrder}
            className="w-full bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold py-3.5 rounded-full shadow-md shadow-blue-600/20 transition-all active:scale-[0.98]"
          >
            View Order Details
          </button>
          <button
            onClick={onContinueShopping}
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#1664F6] text-slate-700 dark:text-slate-200 font-semibold py-3.5 rounded-full transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

interface TrackOrderProps {
  order: OrderInfo | null;
  onBack: () => void;
  onContinueShopping: () => void;
}

export const TrackOrder: React.FC<TrackOrderProps> = ({
  order,
  onBack,
  onContinueShopping,
}) => {
  const [lookupId, setLookupId] = useState(order?.orderNumber || '');
  const [searched, setSearched] = useState(false);

  const timeline = [
    { title: 'Order Placed', time: order?.createdAt || 'Today, 10:30 AM', done: true },
    { title: 'Processing', time: 'Confirmed & Packed', done: true },
    { title: 'Shipped', time: 'Dispatched from hub', done: true },
    { title: 'Out for Delivery', time: `Expected ${order?.estimatedDelivery || 'Soon'}`, done: false },
    { title: 'Delivered', time: 'Pending', done: false },
  ];

  return (
    <div className="container mx-auto px-4 lg:px-6 py-8 max-w-3xl min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#1664F6]"
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
            Track Your Order
          </h1>
          {order && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Order #{order.orderNumber}
            </p>
          )}
        </div>
      </div>

      {!order ? (
        <div className="bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-6 sm:p-8 shadow-sm text-center">
          <div className="w-14 h-14 rounded-full bg-[#EBF2FF] dark:bg-blue-900/30 text-[#1664F6] flex items-center justify-center mx-auto mb-4">
            <Package size={26} />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            Enter your Order ID
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Track live delivery status for your Dealykart order.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearched(true);
            }}
            className="flex gap-2 max-w-md mx-auto mb-4"
          >
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="e.g. DK123456"
              className="flex-1 h-11 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-base sm:text-sm focus:outline-none focus:border-[#1664F6]"
            />
            <button
              type="submit"
              className="px-6 h-11 rounded-full bg-[#1664F6] hover:bg-[#1354D1] text-white font-semibold text-sm"
            >
              Track
            </button>
          </form>
          {searched && (
            <p className="text-xs text-slate-500 mb-4">
              No recent order found for "{lookupId || 'empty'}". Place an order from the store to see live tracking here.
            </p>
          )}
          <button
            onClick={onContinueShopping}
            className="text-sm font-semibold text-[#1664F6] hover:underline"
          >
            Browse Products →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Timeline */}
          <div className="md:col-span-7 bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-6 shadow-sm">
            <div className="space-y-6">
              {timeline.map((step, idx) => (
                <div key={step.title} className="flex gap-4 relative">
                  {idx < timeline.length - 1 && (
                    <div
                      className={`absolute left-[13px] top-7 bottom-[-24px] w-0.5 ${
                        step.done ? 'bg-[#1664F6]' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  )}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      step.done
                        ? 'bg-[#1664F6] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {step.done ? <CheckCircle2 size={15} /> : <Clock size={14} />}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        step.done
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{step.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Info & Visual Map Card */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-white dark:bg-dark-card border border-slate-200/80 dark:border-dark-border rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EBF2FF] dark:bg-blue-900/30 text-[#1664F6] flex items-center justify-center shrink-0">
                  <Truck size={18} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Estimated Delivery</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {order.estimatedDelivery}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EBF2FF] dark:bg-blue-900/30 text-[#1664F6] flex items-center justify-center shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Shipping Address</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {order.shippingAddress.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Visual Route Card */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-dark-border bg-gradient-to-br from-[#EBF2FF] to-[#F8FAFC] dark:from-slate-800 dark:to-slate-900 p-5 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-[#1664F6] flex items-center gap-1.5">
                  <Navigation size={14} /> Live Route
                </span>
                <span className="text-[11px] font-semibold bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-slate-600 dark:text-slate-300 shadow-sm">
                  In Transit
                </span>
              </div>
              <div className="flex items-center justify-between py-3 px-2">
                <div className="w-8 h-8 rounded-full bg-[#1664F6] text-white flex items-center justify-center shadow-md">
                  <Truck size={15} />
                </div>
                <div className="flex-1 mx-2 border-t-2 border-dashed border-[#1664F6]/50" />
                <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 text-[#1664F6] border border-[#1664F6] flex items-center justify-center shadow-sm">
                  <MapPin size={15} />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Package is on the way to {order.shippingAddress.city}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
