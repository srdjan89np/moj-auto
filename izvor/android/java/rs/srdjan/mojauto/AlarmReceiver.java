package rs.srdjan.mojauto;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public class AlarmReceiver extends BroadcastReceiver {
    static final String CH = "podsetnici";

    @Override public void onReceive(Context c, Intent i) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        String title = i.getStringExtra("title"), text = i.getStringExtra("text");
        Notification.Builder b = new Notification.Builder(c);
        if (Build.VERSION.SDK_INT >= 26) {
            // Kanal postoji tek od API 26, a prevodi se uz API 23, zato refleksija.
            try {
                Class<?> k = Class.forName("android.app.NotificationChannel");
                Object ch = k.getConstructor(String.class, CharSequence.class, int.class).newInstance(CH, "Podsetnici", 4);
                NotificationManager.class.getMethod("createNotificationChannel", k).invoke(nm, ch);
                Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, CH);
            } catch (Exception e) { android.util.Log.e("MojAuto", "channel", e); }
        }
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | Alarms.IMMUTABLE);
        b.setSmallIcon(R.drawable.bell).setColor(0xFFFF7A1A).setContentTitle(title).setContentText(text)
                .setAutoCancel(true).setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH).setContentIntent(open);
        nm.notify(String.valueOf(title).hashCode(), b.build());
    }
}
