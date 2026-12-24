package android.print;

import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.IOException;

/**
 * Writes what a page would print straight into a PDF file, without the print dialog. Android keeps the constructors of
 * its two callbacks to this package, which is why this class lives here. A phone that refuses them does so before
 * anything is printed, and the caller falls back to the dialog.
 */
public final class PdfFile {
    public interface Done {
        void done(boolean written);
    }

    private final PrintDocumentAdapter pages;
    private final File file;
    private final Done then;
    private final PrintDocumentAdapter.LayoutResultCallback laidOut;
    private final PrintDocumentAdapter.WriteResultCallback wrote;
    private ParcelFileDescriptor out;

    public static void write(PrintDocumentAdapter pages, PrintAttributes paper, File file, Done then) {
        PdfFile job = new PdfFile(pages, file, then);
        pages.onStart();
        pages.onLayout(null, paper, new CancellationSignal(), job.laidOut, new Bundle());
    }

    private PdfFile(PrintDocumentAdapter pages, File file, Done then) {
        this.pages = pages;
        this.file = file;
        this.then = then;
        laidOut = new PrintDocumentAdapter.LayoutResultCallback() {
            @Override
            public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                fill();
            }

            @Override
            public void onLayoutFailed(CharSequence why) {
                end(false);
            }

            @Override
            public void onLayoutCancelled() {
                end(false);
            }
        };
        wrote = new PrintDocumentAdapter.WriteResultCallback() {
            @Override
            public void onWriteFinished(PageRange[] written) {
                end(true);
            }

            @Override
            public void onWriteFailed(CharSequence why) {
                end(false);
            }

            @Override
            public void onWriteCancelled() {
                end(false);
            }
        };
    }

    private void fill() {
        try {
            out = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_TRUNCATE | ParcelFileDescriptor.MODE_READ_WRITE);
        } catch (IOException noRoom) {
            end(false);
            return;
        }
        pages.onWrite(new PageRange[] {PageRange.ALL_PAGES}, out, new CancellationSignal(), wrote);
    }

    private void end(boolean good) {
        try {
            if (out != null) out.close();
        } catch (IOException late) {
            good = false;
        }
        pages.onFinish();
        then.done(good && file.length() > 0);
    }
}
