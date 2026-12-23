// Only to compile: Ubuntu's Android library is older than this class. It is not put in the app.
package android.content.pm;

public class ShortcutInfo {
    public static class Builder {
        public Builder(android.content.Context c, String id) { }
        public Builder setShortLabel(CharSequence s) { return this; }
        public Builder setIcon(android.graphics.drawable.Icon i) { return this; }
        public Builder setIntent(android.content.Intent i) { return this; }
        public ShortcutInfo build() { return null; }
    }
}
