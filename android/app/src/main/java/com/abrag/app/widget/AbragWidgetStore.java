package com.abrag.app.widget;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;

public final class AbragWidgetStore {
    public static final String PREFS_NAME = "abrag_widget_prefs";

    private AbragWidgetStore() {}

    public static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);

        int[] dailyIds = manager.getAppWidgetIds(new ComponentName(context, AbragDailyWidgetProvider.class));
        if (dailyIds != null && dailyIds.length > 0) {
            AbragDailyWidgetProvider.updateWidgets(context, manager, dailyIds);
        }

        int[] moonIds = manager.getAppWidgetIds(new ComponentName(context, AbragMoonWidgetProvider.class));
        if (moonIds != null && moonIds.length > 0) {
            AbragMoonWidgetProvider.updateWidgets(context, manager, moonIds);
        }
    }
}
