import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Linking, Modal, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { colors } from "@/theme";
import { SITE_URL } from "./config";
import type { RazorpaySuccess } from "./api/wallet";

/**
 * Razorpay Checkout, the same web checkout the website opens (checkout.razorpay.com), shown in a
 * full-screen WebView. Works in Expo Go and in builds. UPI app links (upi://, intent://…) open the UPI app.
 */

export interface CheckoutOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
}

/** Thrown when the player closes the checkout without paying; callers should ignore it. */
export class PaymentCancelledError extends Error {}

type Pending = { opts: CheckoutOptions; resolve: (r: RazorpaySuccess) => void; reject: (e: Error) => void };

const CheckoutContext = createContext<((opts: CheckoutOptions) => Promise<RazorpaySuccess>) | null>(null);

function page(opts: CheckoutOptions): string {
  const json = JSON.stringify({ ...opts, theme: { color: colors.primary } }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:${colors.bg}}</style></head><body>
<script>function send(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))}</script>
<script src="https://checkout.razorpay.com/v1/checkout.js" onerror="send({type:'error',message:'Couldn\\'t load the payment window. Check your connection and try again.'})"></script>
<script>
(function(){
  if(!window.Razorpay) return;
  var failed=null;
  var o=${json};
  o.handler=function(r){send({type:'success',data:r})};
  o.modal={ondismiss:function(){send({type:'dismiss',message:failed})}};
  var rzp=new Razorpay(o);
  rzp.on('payment.failed',function(r){failed=(r&&r.error&&r.error.description)||'Payment failed.'});
  rzp.open();
})();
</script></body></html>`;
}

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const done = useRef(false);
  const insets = useSafeAreaInsets();

  const open = useCallback(
    (opts: CheckoutOptions) =>
      new Promise<RazorpaySuccess>((resolve, reject) => {
        done.current = false;
        setPending({ opts, resolve, reject });
      }),
    [],
  );

  function finish(fn: (p: Pending) => void) {
    if (!pending || done.current) return;
    done.current = true;
    fn(pending);
    setPending(null);
  }

  function onMessage(e: WebViewMessageEvent) {
    let msg: { type: string; data?: RazorpaySuccess; message?: string | null };
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (msg.type === "success" && msg.data) finish((p) => p.resolve(msg.data!));
    else if (msg.type === "dismiss") finish((p) => p.reject(msg.message ? new Error(msg.message) : new PaymentCancelledError()));
    else if (msg.type === "error") finish((p) => p.reject(new Error(msg.message || "Payment failed.")));
  }

  return (
    <CheckoutContext.Provider value={open}>
      {children}
      <Modal visible={!!pending} animationType="slide" onRequestClose={() => finish((p) => p.reject(new PaymentCancelledError()))} statusBarTranslucent>
        <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          {pending ? (
            <WebView
              source={{ html: page(pending.opts), baseUrl: SITE_URL }}
              originWhitelist={["*"]}
              onMessage={onMessage}
              javaScriptEnabled
              domStorageEnabled
              setSupportMultipleWindows={false}
              startInLoadingState
              renderLoading={() => (
                <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
                  <ActivityIndicator color={colors.primary} />
                </View>
              )}
              onShouldStartLoadWithRequest={(req) => {
                if (/^(https?:|about:|data:|blob:)/i.test(req.url)) return true;
                // upi://, intent://, tez://, phonepe:// … → the payment app
                Linking.openURL(req.url).catch(() => undefined);
                return false;
              }}
              style={{ flex: 1, backgroundColor: colors.bg }}
            />
          ) : null}
        </View>
      </Modal>
    </CheckoutContext.Provider>
  );
}

/** Opens Razorpay Checkout for an order; resolves with the signed payment details. */
export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout must be used inside CheckoutProvider");
  return ctx;
}
