package rs.srdjan.mojauto;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** Zakazuje obavestenja. Lista stize iz app.js i cuva se da prezivi restart telefona. */
final class Alarms {
    static final int IMMUTABLE = 1 << 26; // PendingIntent.FLAG_IMMUTABLE

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("mojauto", Context.MODE_PRIVATE); }

    private static PendingIntent pending(Context c, int i, String title, String text) {
        Intent in = new Intent(c, AlarmReceiver.class).putExtra("title", title).putExtra("text", text);
        return PendingIntent.getBroadcast(c, i, in, PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
    }

    static synchronized void apply(Context c, String json) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        int old = prefs(c).getInt("count", 0);
        for (int i = 0; i < old; i++) am.cancel(pending(c, i, "", ""));
        int n = 0;
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                if (o.getLong("at") <= System.currentTimeMillis()) continue;
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, o.getLong("at"), pending(c, n++, o.getString("title"), o.getString("text")));
            }
        } catch (Exception e) { android.util.Log.e("MojAuto", "alarms", e); }
        prefs(c).edit().putString("alarms", json).putInt("count", n).apply();
    }
}
