package rs.srdjan.mojauto;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Alarms.apply(c, Alarms.prefs(c).getString("alarms", "[]")); }
}
