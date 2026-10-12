package app.aidocent;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    private static final String BACK_INVOKE =
        "(function(){if(!window.AiDocentAndroidBack||typeof window.AiDocentAndroidBack.handle!=='function'){return 'missing';}return window.AiDocentAndroidBack.handle();})()";
    /*
      Native padding already clears the status bar, so the page must not add
      env(safe-area-inset-top) or Capacitor's --safe-area-inset-top as well.
      Re-apply if hydration removes the attribute.
    */
    private static final String TOP_INSET_GUARD =
        "(function(){function apply(){var root=document.documentElement;if(!root)return;if(root.dataset.nativeStatusBarInset!=='1'){root.dataset.nativeStatusBarInset='1';}if(root.style.getPropertyValue('--safe-area-inset-top')!=='0px'){root.style.setProperty('--safe-area-inset-top','0px');}}if(!document.documentElement)return;apply();if(window.__aiDocentStatusBarInset)return;window.__aiDocentStatusBarInset=1;new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['data-native-status-bar-inset','style']});})();";

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private String backScript = "";
    private OnBackPressedCallback backCallback;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        backScript = readAsset("android-back.js");
        installStatusBarInset();
        if (bridge == null) {
            return;
        }
        bridge.addWebViewListener(
            new WebViewListener() {
                @Override
                public void onPageStarted(WebView webView) {
                    injectBackScript(webView);
                    scheduleTopInsetGuard();
                }

                @Override
                public void onPageLoaded(WebView webView) {
                    injectBackScript(webView);
                    scheduleTopInsetGuard();
                }
            }
        );
    }

    @Override
    public void onResume() {
        super.onResume();
        if (bridge == null) {
            return;
        }
        injectBackScript(bridge.getWebView());
        requestStatusBarInset();
        scheduleTopInsetGuard();
        if (backCallback != null) {
            backCallback.remove();
        }
        backCallback =
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    dispatchAndroidBack();
                }
            };
        getOnBackPressedDispatcher().addCallback(this, backCallback);
    }

    private void dispatchAndroidBack() {
        if (bridge == null || bridge.getWebView() == null) {
            finish();
            return;
        }
        WebView webView = bridge.getWebView();
        webView.evaluateJavascript(BACK_INVOKE, value -> onBackResult(webView, value, false));
    }

    private void onBackResult(WebView webView, String value, boolean retried) {
        String action = unquote(value);
        if ("exit".equals(action)) {
            runOnUiThread(this::finish);
            return;
        }
        if ("missing".equals(action) && !retried) {
            injectBackScript(webView);
            webView.evaluateJavascript(BACK_INVOKE, next -> onBackResult(webView, next, true));
            return;
        }
        if ("missing".equals(action)) {
            runOnUiThread(() -> {
                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    finish();
                }
            });
        }
    }

    private void installStatusBarInset() {
        if (bridge == null || bridge.getWebView() == null) {
            return;
        }
        WebView webView = bridge.getWebView();
        if (!(webView.getParent() instanceof View host)) {
            return;
        }
        int background = ContextCompat.getColor(this, R.color.app_background);
        host.setBackgroundColor(background);
        webView.setBackgroundColor(background);
        ViewCompat.setOnApplyWindowInsetsListener(host, (view, windowInsets) -> {
            Insets statusBars = windowInsets.getInsets(WindowInsetsCompat.Type.statusBars());
            Insets cutout = windowInsets.getInsets(WindowInsetsCompat.Type.displayCutout());
            int top = Math.max(statusBars.top, cutout.top);
            if (view.getPaddingTop() != top) {
                view.setPadding(view.getPaddingLeft(), top, view.getPaddingRight(), view.getPaddingBottom());
            }
            WindowInsetsCompat adjusted = new WindowInsetsCompat.Builder(windowInsets)
                .setInsets(
                    WindowInsetsCompat.Type.statusBars(),
                    Insets.of(statusBars.left, 0, statusBars.right, statusBars.bottom)
                )
                .setInsets(
                    WindowInsetsCompat.Type.displayCutout(),
                    Insets.of(cutout.left, 0, cutout.right, cutout.bottom)
                )
                .build();
            scheduleTopInsetGuard();
            return adjusted;
        });
        requestStatusBarInset();
    }

    private void requestStatusBarInset() {
        if (bridge == null || bridge.getWebView() == null) {
            return;
        }
        View host = bridge.getWebView().getParent() instanceof View parent ? parent : bridge.getWebView();
        ViewCompat.requestApplyInsets(host);
    }

    private void scheduleTopInsetGuard() {
        mainHandler.post(this::injectTopInsetGuard);
    }

    private void injectTopInsetGuard() {
        if (bridge == null || bridge.getWebView() == null) {
            return;
        }
        bridge.getWebView().evaluateJavascript(TOP_INSET_GUARD, null);
    }

    private void injectBackScript(WebView webView) {
        if (webView == null || backScript.isEmpty()) {
            return;
        }
        webView.evaluateJavascript(backScript, null);
    }

    private String readAsset(String name) {
        try (InputStream input = getAssets().open(name); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int read;
            while ((read = input.read(buffer)) >= 0) {
                output.write(buffer, 0, read);
            }
            return output.toString(StandardCharsets.UTF_8);
        } catch (IOException exception) {
            return "";
        }
    }

    private String unquote(String value) {
        if (value == null || "null".equals(value)) {
            return "missing";
        }
        String action = value.trim();
        if (action.length() >= 2 && action.charAt(0) == '"' && action.charAt(action.length() - 1) == '"') {
            action = action.substring(1, action.length() - 1);
        }
        return action;
    }
}
