import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Icon } from "../components/ui";
import { media } from "../media";
import { checkoutUrl, PRICE } from "../program";

// Card entry happens only on the hosted checkout page (e.g. a Stripe Payment
// Link). This app never renders card fields or sees card numbers.
export function PaymentScreen() {
  const navigate = useNavigate();
  const [note, setNote] = useState("");

  const goToCheckout = () => {
    if (!checkoutUrl) {
      setNote("Checkout opens at launch. Nothing has been charged.");
      return;
    }
    window.location.assign(checkoutUrl);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 pt-4">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)}>
          <Icon name="arrow_back_ios_new" />
        </button>
        <h1 className="text-lg font-bold">Checkout</h1>
      </header>
      <div className="px-5 pt-4">
        <div className="overflow-hidden rounded-3xl bg-surface-dark">
          <img src={media.paymentDish} alt="" className="h-28 w-full object-cover" />
          <div className="flex items-end justify-between p-4">
            <div>
              <p className="font-bold">16-Week Mastery Program</p>
              <p className="text-sm text-text-secondary">Culinary foundations curriculum</p>
            </div>
            <p className="text-2xl font-extrabold">{PRICE}.00</p>
          </div>
        </div>

        <p className="mt-6 flex items-start gap-2 text-sm text-text-secondary">
          <Icon name="lock" className="text-base" />
          {checkoutUrl ? "Check available payment methods on the checkout page." : "Checkout is closed. This is the planned price."}
        </p>
        {note && <p className="mt-3 text-sm text-primary">{note}</p>}
        <button
          type="button"
          disabled={!checkoutUrl} onClick={goToCheckout}
          className="mt-5 flex w-full items-center justify-between rounded-full bg-primary px-6 py-4 font-bold text-black"
        >
          <span>{checkoutUrl ? "Continue to Checkout" : "Checkout closed"}</span>
          <span>{PRICE}.00</span>
        </button>
        <p className="py-6 text-center text-xs text-text-secondary">
          <Link className="underline" to="/terms">Terms of Service</Link> · <Link className="underline" to="/privacy">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}
