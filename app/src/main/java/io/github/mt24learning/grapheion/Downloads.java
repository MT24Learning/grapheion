package io.github.mt24learning.grapheion;

import android.Manifest;
import android.annotation.TargetApi;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Puts a copy of a finished file in Downloads itself: other apps show it at once when a file is to be chosen. */
final class Downloads {
    private Downloads() {}

    static boolean needsPermission(Context context) {
        return Build.VERSION.SDK_INT < 29 && context.checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED;
    }

    static void add(Context context, File file) throws IOException {
        // An older version is only written over when there is clearly room for the whole new one.
        if (context.getFilesDir().getUsableSpace() < file.length() * 2 + 2_000_000) throw new IOException();
        if (Build.VERSION.SDK_INT >= 29) addToList(context, file);
        else addToFolder(context, file);
    }

    /** What this app has put in Downloads before: the name of its own file, and where the copy went. */
    private static SharedPreferences placed(Context context) {
        return context.getSharedPreferences("downloads", Context.MODE_PRIVATE);
    }

    @TargetApi(29)
    private static void addToList(Context context, File file) throws IOException {
        ContentResolver files = context.getContentResolver();
        // A new version of the same document takes the place of the one before, unless the person has moved or renamed it.
        String before = placed(context).getString(file.getName(), "");
        int cut = before.indexOf('\n');
        if (cut > 0) {
            Uri place = Uri.parse(before.substring(0, cut));
            if (before.substring(cut + 1).equals(whereIs(files, place))) {
                try (OutputStream out = files.openOutputStream(place, "wt")) {
                    copy(file, out);
                    return;
                } catch (IOException | SecurityException removedOrNotOurs) {
                    // a new entry is made below
                }
            }
        }
        ContentValues entry = new ContentValues();
        entry.put(MediaStore.MediaColumns.DISPLAY_NAME, file.getName());
        entry.put(MediaStore.MediaColumns.MIME_TYPE, OneFile.typeOf(file.getName()));
        entry.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/");
        entry.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri place = files.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, entry);
        if (place == null) throw new IOException();
        try (OutputStream out = files.openOutputStream(place)) {
            copy(file, out);
        } catch (IOException noRoom) {
            files.delete(place, null, null);
            throw noRoom;
        }
        entry.clear();
        entry.put(MediaStore.MediaColumns.IS_PENDING, 0);
        files.update(place, entry, null, null);
        placed(context).edit().putString(file.getName(), place + "\n" + whereIs(files, place)).apply();
    }

    /** The folder and the name of an entry, or "" when it is gone. */
    @TargetApi(29)
    private static String whereIs(ContentResolver files, Uri place) {
        try (Cursor found = files.query(place, new String[] {MediaStore.MediaColumns.RELATIVE_PATH, MediaStore.MediaColumns.DISPLAY_NAME}, null, null, null)) {
            return found != null && found.moveToFirst() ? found.getString(0) + found.getString(1) : "";
        } catch (RuntimeException gone) {
            return "";
        }
    }

    private static void addToFolder(Context context, File file) throws IOException {
        File folder = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        folder.mkdirs();
        String name = file.getName(), before = placed(context).getString(name, "");
        int dot = name.lastIndexOf('.');
        File copy = before.isEmpty() ? new File(folder, name) : new File(before);
        // A file of the same name that this app did not make is never written over.
        for (int n = 1; copy.exists() && !copy.getPath().equals(before); n++) copy = new File(folder, name.substring(0, dot) + " (" + n + ")" + name.substring(dot));
        try (OutputStream out = new FileOutputStream(copy)) {
            copy(file, out);
        }
        placed(context).edit().putString(name, copy.getPath()).apply();
        MediaScannerConnection.scanFile(context.getApplicationContext(), new String[] {copy.getPath()}, new String[] {OneFile.typeOf(name)}, null);
    }

    static void copy(File file, OutputStream out) throws IOException {
        if (out == null) throw new IOException();
        try (InputStream in = new FileInputStream(file)) {
            byte[] part = new byte[65536];
            for (int n; (n = in.read(part)) > 0; ) out.write(part, 0, n);
        }
    }
}
