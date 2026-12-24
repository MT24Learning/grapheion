package io.github.mt24learning.grapheion;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.Locale;

/** Read access to one finished file, for the app that opens or sends it. Android lets nobody in without that tap. */
public class OneFile extends ContentProvider {
    /** Finished files, kept inside the app, so that they can be sent again even after the copy in Downloads is gone. */
    static File folder(Context context) {
        File folder = new File(context.getFilesDir(), "made");
        folder.mkdirs();
        return folder;
    }

    /** A plain name inside that folder, whatever the page asks for. */
    static File in(File folder, String name) {
        return new File(folder, name.replaceAll("[/\\\\:*?\"<>|\\x00-\\x1f]", " ").replaceAll("^[. ]+", "_"));
    }

    static Uri of(String name) {
        return new Uri.Builder().scheme("content").authority("io.github.mt24learning.grapheion.file").appendPath(name).build();
    }

    static String typeOf(String name) {
        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT));
        return type == null ? "application/octet-stream" : type;
    }

    private File fileOf(Uri uri) throws FileNotFoundException {
        File file = in(folder(getContext()), String.valueOf(uri.getLastPathSegment()));
        if (!file.isFile()) throw new FileNotFoundException();
        return file;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(fileOf(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] columns, String where, String[] values, String order) {
        try {
            File file = fileOf(uri);
            MatrixCursor answer = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
            answer.addRow(new Object[] {file.getName(), file.length()});
            return answer;
        } catch (FileNotFoundException gone) {
            return null;
        }
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return typeOf(String.valueOf(uri.getLastPathSegment())); }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String where, String[] values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] of) { throw new UnsupportedOperationException(); }
}
