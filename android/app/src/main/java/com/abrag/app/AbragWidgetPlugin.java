package com.abrag.app;

import android.content.SharedPreferences;
import com.abrag.app.widget.AbragWidgetStore;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AbragWidget")
public class AbragWidgetPlugin extends Plugin {

    @PluginMethod
    public void syncWidgetData(PluginCall call) {
        SharedPreferences.Editor ed = AbragWidgetStore.prefs(getContext()).edit();
        ed.putString("signSlug", call.getString("signSlug", "leo"));
        ed.putString("signName", call.getString("signName", "برج الأسد"));
        ed.putString("dateLabel", call.getString("dateLabel", "اليوم"));
        ed.putString("headline", call.getString("headline", ""));
        ed.putString("advice", call.getString("advice", "يوم مناسب لترتيب أولوياتك المهنية بهدوء وثقة."));
        ed.putInt("careerScore", call.getInt("careerScore", 90));
        ed.putInt("loveScore", call.getInt("loveScore", 88));
        ed.putInt("healthScore", call.getInt("healthScore", 90));
        ed.putString("goldenHour", call.getString("goldenHour", "10:15 ص"));
        ed.putString("moonPhase", call.getString("moonPhase", "القمر"));
        ed.putInt("moonPct", call.getInt("moonPct", 92));
        ed.putString("luckyColor", call.getString("luckyColor", "الذهبي"));
        ed.putInt("luckyNumber", call.getInt("luckyNumber", 7));
        ed.apply();

        AbragWidgetStore.refreshAllWidgets(getContext());

        JSObject ret = new JSObject();
        ret.put("updated", true);
        call.resolve(ret);
    }
}
