package io.github.mt24learning.grapheion;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PdfFile;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Shows the page in assets/ and gives it what only the phone can do: keep, print, save, open, send. */
public class MainActivity extends Activity {
    // Android reserves this name for pages that live inside an app; it is never fetched from the internet.
    private static final String HOST = "appassets.androidplatform.net";

    private final ExecutorService work = Executors.newSingleThreadExecutor(); // one thing at a time
    private WebView web;
    private ValueCallback<Uri[]> chosen;
    private Runnable afterPermission;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.sea));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setTextZoom(100); // a page on paper has its own sizes; the app's own words follow textSize()
        web.setWebViewClient(new LocalPages());
        web.setWebChromeClient(new Choosing());
        web.addJavascriptInterface(new Bridge(), "Native");

        FrameLayout frame = new FrameLayout(this);
        frame.addView(web);
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) keepClearOfSystemBars(frame);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                        @Override
                        public void onBackInvoked() {
                            goBack();
                        }
                    });
        }
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private static void keepClearOfSystemBars(View frame) {
        frame.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                Insets edge = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edge.left, edge.top, edge.right, edge.bottom);
                return WindowInsets.CONSUMED;
            }
        });
    }

    /** Runs a command in the page, from any thread. */
    private void run(final String script) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (!isDestroyed()) web.evaluateJavascript(script, null);
            }
        });
    }

    private void answer(int call, boolean good, String more) {
        run("phone.done(" + call + "," + good + "," + JSONObject.quote(more) + ")");
    }

    /** Android 12 and older; newer versions use the callback registered above. */
    @Override
    public void onBackPressed() {
        goBack();
    }

    private void goBack() {
        web.evaluateJavascript("goBack()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String closedSomething) {
                if (!"true".equals(closedSomething)) moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onDestroy() {
        work.shutdown();
        super.onDestroy();
        web.destroy();
    }

    private boolean start(Intent intent) {
        try {
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException | SecurityException nobody) {
            return false;
        }
    }

    // ---------- Permissions, asked for at the moment they are needed ----------

    @Override
    public void onRequestPermissionsResult(int request, String[] permissions, int[] answers) {
        if (request == 1 && afterPermission != null) {
            afterPermission.run();
            afterPermission = null;
        }
    }

    // ---------- Finished files ----------

    /** Copies a finished file to Downloads and tells the page. Android 9 and older ask for a permission first. */
    private void deliver(final int call, final File file) {
        final Runnable save = new Runnable() {
            @Override
            public void run() {
                work.execute(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            if (Downloads.needsPermission(MainActivity.this)) throw new IOException();
                            Downloads.add(MainActivity.this, file);
                            answer(call, true, "");
                        } catch (IOException | RuntimeException stays) {
                            answer(call, true, "inside"); // it can still be opened and sent
                        }
                    }
                });
            }
        };
        if (!Downloads.needsPermission(this)) {
            save.run();
            return;
        }
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                afterPermission = save;
                requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
            }
        });
    }

    private void print(final int call, final String name, final boolean post) {
        final File file = OneFile.in(OneFile.folder(this), name), fresh = new File(getCacheDir(), "page.pdf");
        final PrintAttributes paper = new PrintAttributes.Builder()
                .setMediaSize(post ? new PrintAttributes.MediaSize("post", "Post", 8268, 10335) : PrintAttributes.MediaSize.ISO_A4)
                .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 600, 600))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                .build();
        final String title = name.replaceAll("\\.pdf$", "");
        try {
            PdfFile.write(web.createPrintDocumentAdapter(title), paper, fresh, new PdfFile.Done() {
                @Override
                public void done(boolean written) {
                    if (written && fresh.renameTo(file)) deliver(call, file); // the older file stays until the new one is whole
                    else answer(call, false, "");
                }
            });
        } catch (Throwable refused) { // a phone that keeps those callbacks to itself: its own print dialog can save the same PDF
            getSystemService(PrintManager.class).print(title, web.createPrintDocumentAdapter(title), paper);
            answer(call, false, "dialog");
        }
    }

    // ---------- What the page can ask for (window.Native) ----------

    private File pictures() {
        File folder = new File(getFilesDir(), "pictures");
        folder.mkdirs();
        return folder;
    }

    private final class Bridge {
        private final File state = new File(getFilesDir(), "state.json");

        private final File older = new File(getFilesDir(), "state.older");

        private String read(File file) {
            try {
                return file.isFile() ? new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8) : "";
            } catch (IOException unreadable) {
                return "unreadable";
            }
        }

        @JavascriptInterface
        public String load() {
            return read(state);
        }

        /** What was there when the app last opened well, for the day the newest file is damaged. */
        @JavascriptInterface
        public String loadOlder() {
            return read(older);
        }

        @JavascriptInterface
        public void wasGood() {
            try {
                Files.copy(state.toPath(), older.toPath(), StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException noRoom) {
                // the newest one is still good
            }
        }

        /** The size of letters that was chosen in the settings of the phone; 1 is the usual one. */
        @JavascriptInterface
        public double textSize() {
            return getResources().getConfiguration().fontScale;
        }

        /** Written beside the old one and then put in its place, so that a phone that dies halfway loses nothing. */
        @JavascriptInterface
        public synchronized boolean save(String text) {
            File next = new File(getFilesDir(), "state.new");
            try (FileOutputStream out = new FileOutputStream(next)) {
                out.write(text.getBytes(StandardCharsets.UTF_8));
                out.getFD().sync();
                Files.move(next.toPath(), state.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
                return true;
            } catch (IOException noRoom) {
                return false;
            }
        }

        @JavascriptInterface
        public void picture(String id, String data) {
            try {
                Files.write(OneFile.in(pictures(), id).toPath(), Base64.decode(data, Base64.DEFAULT));
            } catch (IOException | IllegalArgumentException lost) {
                // the page shows its empty frame
            }
        }

        /** Clears away the pictures and finished files that no document mentions any more. */
        @JavascriptInterface
        public void keepPictures(String ids, String names) {
            keepOnly(pictures(), Arrays.asList(ids.split(" ")));
            List<String> kept = new ArrayList<>();
            for (String name : names.split("\n")) kept.add(OneFile.in(pictures(), name).getName());
            keepOnly(OneFile.folder(MainActivity.this), kept);
        }

        private void keepOnly(File folder, List<String> names) {
            File[] all = folder.listFiles();
            if (all != null) for (File file : all) if (!names.contains(file.getName()) && !file.getName().startsWith("Grapheion copy")) file.delete();
        }

        @JavascriptInterface
        public void pdf(final int call, final String name, final boolean post) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    print(call, name, post);
                }
            });
        }

        @JavascriptInterface
        public void put(final int call, final String name, String type, final String data) {
            work.execute(new Runnable() {
                @Override
                public void run() {
                    File file = OneFile.in(OneFile.folder(MainActivity.this), name);
                    File fresh = new File(getCacheDir(), "file");
                    try {
                        Files.write(fresh.toPath(), Base64.decode(data, Base64.DEFAULT));
                        if (!fresh.renameTo(file)) throw new IOException();
                        deliver(call, file);
                    } catch (IOException | IllegalArgumentException failed) {
                        answer(call, false, "");
                    }
                }
            });
        }

        @JavascriptInterface
        public void open(int call, String name) {
            give(call, name, "", true);
        }

        @JavascriptInterface
        public void send(int call, String name, String subject) {
            give(call, name, subject, false);
        }

        private void give(final int call, String name, String subject, boolean look) {
            File file = OneFile.in(OneFile.folder(MainActivity.this), name);
            if (!file.isFile()) {
                answer(call, false, "gone");
                return;
            }
            Uri address = OneFile.of(file.getName());
            String type = getContentResolver().getType(address);
            Intent intent;
            if (look) {
                intent = new Intent(Intent.ACTION_VIEW).setDataAndType(address, type);
            } else {
                intent = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_SUBJECT, subject).putExtra(Intent.EXTRA_STREAM, address);
                intent.setClipData(ClipData.newRawUri(null, address));
            }
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            final Intent go = look ? intent : Intent.createChooser(intent, null);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    answer(call, start(go), "");
                }
            });
        }
    }

    // ---------- Choosing a photo, a PDF or a copy ----------

    private final class Choosing extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> answer, FileChooserParams what) {
            if (chosen != null) chosen.onReceiveValue(null);
            chosen = answer;
            String[] types = what.getAcceptTypes();
            String type = types.length > 0 && !types[0].isEmpty() ? types[0] : "*/*";
            if (type.contains("json")) type = "*/*"; // file managers rarely know that type
            try {
                startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type), 3);
            } catch (ActivityNotFoundException nobody) {
                chosen.onReceiveValue(null);
                chosen = null;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request != 3 || chosen == null) return;
        chosen.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[] {data.getData()} : null);
        chosen = null;
    }

    // ---------- Serving the page and the pictures from inside the app ----------

    private final class LocalPages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri address = request.getUrl();
            String path = address.getPath();
            if ("blob".equals(address.getScheme()) || "data".equals(address.getScheme())) return null;
            try {
                if (!HOST.equals(address.getHost()) || path == null) throw new IOException();
                if (path.startsWith("/pic/")) return new WebResourceResponse(typeOf(path), null, new FileInputStream(OneFile.in(pictures(), path.substring(5))));
                return new WebResourceResponse(typeOf(path), "utf-8", getAssets().open(path.substring(1)));
            } catch (IOException missing) {
                return new WebResourceResponse("text/plain", null, 404, "Not found", null, null);
            }
        }

        private String typeOf(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js") || path.endsWith(".mjs")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".webp")) return "image/webp";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".jpg")) return "image/jpeg";
            return "font/woff2";
        }

        /** The page never leaves the app. Its one link, to the site of its maker, opens in the browser; nothing else can. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if ("https://mt24elenkosmos.github.io/".equals(request.getUrl().toString())) start(new Intent(Intent.ACTION_VIEW, request.getUrl()));
            return true;
        }

        /** The phone ran out of memory and closed the page: open it again instead of crashing. Nothing is lost, all is saved. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }
    }
}
