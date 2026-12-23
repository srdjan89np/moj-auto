package rs.srdjan.mojauto;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int EXPORT = 1, IMPORT = 2;
    private WebView web;
    private String pendingExport;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) pendingExport = state.getString("export");
        web = new WebView(this);
        web.setBackgroundColor(0xFF151A22);
        web.getSettings().setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Bridge(), "Native");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); out.putString("export", pendingExport); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.goBack ? goBack() : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
        });
    }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        Uri uri = res == RESULT_OK && data != null ? data.getData() : null;
        if (uri == null) return;
        if (req == EXPORT) {
            boolean ok = false;
            try {
                OutputStream o = getContentResolver().openOutputStream(uri);
                try { o.write(pendingExport.getBytes("UTF-8")); } finally { o.close(); }
                ok = true;
            } catch (Exception e) { android.util.Log.e("MojAuto", "export", e); }
            pendingExport = null;
            web.evaluateJavascript("onExport(" + ok + ")", null);
        } else if (req == IMPORT) {
            String s = "";
            try {
                InputStream in = getContentResolver().openInputStream(uri);
                try {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0 && b.size() < 10000000) b.write(buf, 0, n);
                    s = b.toString("UTF-8");
                } finally { in.close(); }
            } catch (Exception e) { android.util.Log.e("MojAuto", "import", e); }
            web.evaluateJavascript("onImport(" + JSONObject.quote(s) + ")", null);
        }
    }

    private void start(final Intent i, final int req) {
        runOnUiThread(new Runnable() { @Override public void run() {
            try { startActivityForResult(i, req); }
            catch (Exception e) { android.widget.Toast.makeText(MainActivity.this, "Nema aplikacije za fajlove na telefonu.", android.widget.Toast.LENGTH_LONG).show(); }
        } });
    }

    private final class Bridge {
        @JavascriptInterface public String load() { return Alarms.prefs(MainActivity.this).getString("data", ""); }

        @JavascriptInterface public void save(String s) { Alarms.prefs(MainActivity.this).edit().putString("data", s).commit(); }

        @JavascriptInterface public void schedule(final String json) {
            Alarms.apply(getApplicationContext(), json);
            if (Build.VERSION.SDK_INT >= 33 && !"[]".equals(json)) runOnUiThread(new Runnable() { @Override public void run() {
                String p = "android.permission.POST_NOTIFICATIONS";
                if (checkSelfPermission(p) != android.content.pm.PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{p}, 3);
            } });
        }

        @JavascriptInterface public void exportFile(String name, String content) {
            pendingExport = content;
            start(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), EXPORT);
        }

        @JavascriptInterface public void importFile() {
            start(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT);
        }
    }
}
