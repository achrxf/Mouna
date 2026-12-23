package io.github.achrxf.mouna;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;

/** Lets another app read the one file that was just shared with it, and nothing else. */
public class Files extends ContentProvider {
    private static File folder(Context c) {
        return new File(c.getCacheDir(), "shared");
    }

    static Uri keep(Context c, String name, byte[] data) throws IOException {
        File d = folder(c);
        d.mkdirs();
        File[] old = d.listFiles();
        if (old != null) for (File f : old) if (f.lastModified() < System.currentTimeMillis() - 3600000L) f.delete();
        String safe = name.replaceAll("[^A-Za-z0-9._-]", "-");
        try (FileOutputStream out = new FileOutputStream(new File(d, safe))) {
            out.write(data);
        }
        return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".files").appendPath(safe).build();
    }

    private File file(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        if (n == null || !n.matches("[A-Za-z0-9_-][A-Za-z0-9._-]*")) throw new FileNotFoundException();
        File f = new File(folder(getContext()), n);
        if (!f.isFile()) throw new FileNotFoundException();
        return f;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] want, String where, String[] args, String order) {
        String[] cols = want == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : want;
        MatrixCursor c = new MatrixCursor(cols);
        try {
            File f = file(u);
            Object[] row = new Object[cols.length];
            for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? f.getName() : OpenableColumns.SIZE.equals(cols[i]) ? (Object) f.length() : null;
            c.addRow(row);
        } catch (FileNotFoundException e) {
            // no such file: an empty answer
        }
        return c;
    }

    @Override
    public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        return n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".png") ? "image/png" : "application/octet-stream";
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public Uri insert(Uri u, ContentValues v) {
        return null;
    }

    @Override
    public int delete(Uri u, String s, String[] a) {
        return 0;
    }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) {
        return 0;
    }
}
